# AWS Labs

Laboratorios prácticos para estudiar servicios de AWS. Cada carpeta es un proyecto autocontenido con su código, guía de estudio y pasos de despliegue reales — probados, con bitácora de lo que sale en pantalla.

## Proyectos

| Proyecto | Servicio | Stack | Descripción |
|---|---|---|---|
| [APIElasticBeansTalk](./APIElasticBeansTalk/) | Elastic Beanstalk | Python · FastAPI | API REST de 10 endpoints (cursos y estudiantes) desplegada con EB CLI: Auto Scaling 1→4, health checks, blue/green y anatomía del stack de CloudFormation que EB genera por debajo |
| [mi-api-serverless](./mi-api-serverless/) | Lambda + API Gateway | Python · AWS SAM | API serverless definida en `template.yaml` y desplegada con SAM CLI — el modelo opuesto a Beanstalk: sin servidores, costo $0 en reposo |
| [AWS Learning Hub](./AWS%20Learning%20Hub/) | — | HTML/CSS/JS | Sitio educativo interactivo (roadmap, glosario, quizzes) para aprender AWS de cero. Ideal para publicar con GitHub Pages |

## Los dos modelos de despliegue, lado a lado

Este repo permite comparar en código real la decisión de arquitectura más común en AWS:

| | Elastic Beanstalk (`APIElasticBeansTalk`) | SAM (`mi-api-serverless`) |
|---|---|---|
| Cómputo | EC2 siempre encendidas + Load Balancer | Lambda, ejecuta por invocación |
| Escalado | Auto Scaling Group (instancias) | Automático por invocación |
| Costo en reposo | Instancia mínima 24/7 | $0 |
| CLI | `eb init` → `eb create` → `eb deploy` | `sam build` → `sam deploy` |

Ambos generan CloudFormation por debajo. La teoría completa: [GUIA_ESTUDIO](./APIElasticBeansTalk/GUIA_ESTUDIO.md) (§2 y §9).

## Prerrequisitos comunes

- Cuenta de AWS y usuario IAM con credenciales (`aws configure`)
- AWS CLI — verifica identidad con `aws sts get-caller-identity`
- Python 3.12+
- La CLI de cada lab: `pip install awsebcli` (Beanstalk) o SAM CLI (serverless)

## ⚠️ Costos

Los labs crean recursos reales que cobran por hora (load balancers, EC2, etc.). Al terminar, ejecuta el comando de limpieza de cada lab (`eb terminate`, `sam delete`) — cada README lo indica al final.

## Seguridad

Nunca subas a este repo: credenciales o `.env`, llaves `.pem`, ni volcados de templates de CloudFormation o logs — contienen Account ID y URLs prefirmadas con tokens temporales.

---

Repositorio de estudio de **Erick Escobar** · aprendiendo AWS un despliegue a la vez.
