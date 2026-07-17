# Guía de estudio: AWS Elastic Beanstalk

## 1. Qué es y qué problema resuelve

Elastic Beanstalk (EB) es la plataforma administrada (PaaS) de AWS: tú entregas código, AWS aprovisiona y opera la infraestructura. Por debajo crea recursos estándar que puedes ver en tu cuenta: instancias EC2, un Elastic Load Balancer (ELB), un Auto Scaling Group, Security Groups, métricas en CloudWatch y buckets S3 para las versiones de tu app.

Regla mental: **EB no es un servicio de cómputo nuevo, es un orquestador de servicios que ya conoces.** No pagas por EB; pagas por los recursos que crea (EC2, ELB, etc.).

## 2. Aclaración clave: Elastic Beanstalk vs AWS SAM

Tu enunciado mezclaba ambos. No son compatibles entre sí:

| | Elastic Beanstalk | AWS SAM |
|---|---|---|
| Modelo | Servidores (EC2) siempre encendidos | Serverless (Lambda), ejecuta por invocación |
| Unidad de despliegue | ZIP con tu app + `Procfile` | `template.yaml` → CloudFormation |
| Escalado | Auto Scaling Group (instancias) | Automático por invocación |
| Costo en reposo | Pagas la instancia mínima 24/7 | $0 si nadie llama |
| CLI | `eb` (EB CLI) | `sam` (SAM CLI) |
| Ideal para | Apps web tradicionales, frameworks completos, procesos largos | APIs con tráfico variable, eventos, microservicios |

Ambos usan CloudFormation por debajo, pero **SAM despliega Lambda + API Gateway, nunca Beanstalk**. Este proyecto usa EB; la misma API en SAM sería un ejercicio aparte.

## 3. Arquitectura de un entorno EB

```
Usuario ──HTTP/HTTPS──> Elastic Load Balancer
                             │  (reparte tráfico, reporta a CloudWatch)
              ┌──────────────┼──────────────┐
          EC2 (AZ-a)     EC2 (AZ-b)     EC2 (AZ-c)   ← Auto Scaling: min 1, max N
              │              │              │
              └────── RDS / S3 / DynamoDB ─────┘
```

Conceptos:

- **Aplicación**: contenedor lógico (ej. `cursos-api`). Agrupa versiones y entornos.
- **Versión**: cada ZIP que subes, guardado en S3. Puedes volver a cualquiera (rollback).
- **Entorno**: infraestructura corriendo una versión (ej. `cursos-api-prod`, `cursos-api-dev`).
- **Plataforma**: runtime administrado. Soporta Python, Node.js, Java, PHP, Ruby, Go, .NET/Windows y Docker.

## 4. Escalado automático

Defines mínimo y máximo de instancias (ej. min 1, max 100) y un disparador. EB agrega instancias al superar el umbral y las retira al bajar.

- **Criterios comunes**: CPU sostenida, RAM, latencia (TargetResponseTime del ELB), peticiones por instancia, tráfico de red.
- **Cómo decidir**: identifica tu pico (ej. hora de comida), mide qué recurso se satura primero, y usa ese como disparador. Para APIs, latencia o RequestCount suelen ser mejores que CPU.
- **Costo**: el mínimo define tu gasto base 24/7; el máximo tu techo de gasto en pico.

## 5. Alta disponibilidad con zonas (AZ)

Una región tiene varias zonas de disponibilidad (centros de datos independientes). Conectando el ELB a 2+ zonas, si una zona falla el tráfico se redirige a las otras: failover automático sin intervención. En producción: mínimo 2 instancias en 2 AZ distintas.

## 6. Despliegues sin interrupción

Estrategias que ofrece EB, de más simple a más segura:

1. **All at once**: reemplaza todo a la vez. Hay downtime. Solo para dev.
2. **Rolling**: actualiza por lotes. Capacidad reducida durante el despliegue.
3. **Rolling with additional batch**: agrega instancias extra para no perder capacidad.
4. **Immutable**: crea instancias nuevas en paralelo; si pasan health checks, reemplazan a las viejas.
5. **Blue/Green (swap de DNS)**: creas un entorno nuevo (green), despliegas, pruebas, y ejecutas *Swap Environment URLs*. EB intercambia los CNAME; la transición toma milisegundos y el entorno viejo (blue) queda intacto para rollback inmediato. Es el método de la clase de Platzi.

## 7. Observabilidad y salud

- El ELB y las instancias reportan métricas a **CloudWatch**: latencia, códigos HTTP, tráfico por horario.
- EB hace **health checks** contra una URL de tu app (en este proyecto: `GET /health`). Estados: verde (OK), amarillo (degradado), rojo (fallando), gris (desconocido).
- Logs accesibles con `eb logs` sin entrar por SSH.

## 8. Particularidades de Python en EB (relevante para este proyecto)

- Plataforma actual: *Python 3.x en Amazon Linux 2023*. Sirve la app con **Gunicorn detrás de nginx**, escuchando en el **puerto 8000**.
- Por convención busca `application.py` con un objeto WSGI llamado `application`.
- **FastAPI es ASGI, no WSGI** → se declara un `Procfile` con worker Uvicorn (ver el del proyecto). Sin esto, EB fallaría al arrancar la app.
- `requirements.txt` en la raíz: EB lo instala automáticamente en cada instancia.

## 9. CloudFormation: la sala de máquinas

`eb create` no crea recursos directamente: genera un stack de CloudFormation (`awseb-e-xxxx-stack`, ~1.000 líneas) y CFN lo ejecuta. Dentro del stack: el ALB con su listener y Target Group (health check contra `/health` cada 15 s), dos Security Groups encadenados (internet → ELB:80; la EC2 solo acepta tráfico del ELB), el Auto Scaling Group min 1/max 4 en tres zonas, el Launch Template (AMI AL2023 + UserData de bootstrap con reintentos exponenciales), dos alarmas CloudWatch con los umbrales 70%/20% de `.ebextensions`, y una WaitCondition: si la instancia no reporta éxito en 15 minutos, CFN revierte todo.

`eb deploy` no recrea nada: cambia el parámetro `AppSource` (tu ZIP en S3) y el agente `cfn-hup` de cada instancia ejecuta los hooks de despliegue (pre → enact → post).

Niveles de abstracción: Consola (manual) < EB CLI / SAM CLI (generan CFN) < CDK/Terraform (IaC programático) < CFN puro (control total). SAM *es* CloudFormation con `Transform: AWS::Serverless-2016-10-31`.

**Seguridad**: el template real contiene tu Account ID, IDs de red y URLs prefirmadas con tokens temporales — nunca lo subas crudo a GitHub.

## 10. Bitácora del despliegue real (julio 2026)

- `Health: Grey`, `CNAME: UNKNOWN`, "There are no instances": el entorno sigue creándose (~5 min); gris = desconocido. En vivo: `eb events -f`.
- Ctrl+C en `eb create` no cancela nada: CloudFormation sigue del lado de AWS.
- `GET /` → `{"detail":"Not Found"}`: respondió FastAPI → el despliegue funciona; `/` no es endpoint, usa `/health` o `/docs`.
- Antes de crear recursos: `aws sts get-caller-identity` (el "whoami" de AWS).
- Al terminar: `eb terminate` — el ALB cobra 24/7.

## 11. Preguntas de autoevaluación

1. ¿Por qué no puedes desplegar en Beanstalk con SAM? ¿Qué despliega cada uno?
2. Si tu API duplica tráfico a mediodía, ¿qué métrica de escalado eliges y por qué?
3. ¿Qué ventaja da blue/green frente a rolling si el despliegue sale mal?
4. ¿Por qué la API de este proyecto perdería datos al escalar a 2 instancias? (pista: almacenamiento en memoria → la respuesta está en README.md §Limitaciones)
5. ¿Qué recursos crea EB que igual pagarías si los crearas a mano?
6. ¿Para qué existe la WaitCondition del stack? (pista: qué pasa si la instancia no reporta éxito en 15 min)
7. ¿Cómo aplica `eb deploy` una versión nueva sin recrear infraestructura? (pista: `AppSource` + `cfn-hup`)
