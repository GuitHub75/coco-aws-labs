# API Cursos y Estudiantes — FastAPI en Elastic Beanstalk

Lab práctico: API REST de 10 endpoints desplegada en AWS Elastic Beanstalk. Teoría en `GUIA_ESTUDIO.md`.

## Estructura

```
application.py               # La API (nombre por convención de EB)
requirements.txt             # EB lo instala en cada instancia
Procfile                     # Cómo arrancar la app (uvicorn, puerto 8000)
.ebextensions/01_entorno.config  # Health check + Auto Scaling 1→4
.ebignore                    # Qué excluir del ZIP de despliegue
```

## Los 10 endpoints

| # | Método | Ruta | Descripción |
|---|--------|------|-------------|
| 1 | GET | `/health` | Health check (lo usa el ELB) |
| 2 | GET | `/estudiantes?carrera=&limit=&offset=` | Listar con filtro y paginación |
| 3 | POST | `/estudiantes` | Crear (409 si email duplicado) |
| 4 | GET | `/estudiantes/{id}` | Obtener uno (404 si no existe) |
| 5 | PUT | `/estudiantes/{id}` | Actualizar |
| 6 | DELETE | `/estudiantes/{id}` | Eliminar (204, limpia inscripciones) |
| 7 | GET | `/cursos` | Listar cursos |
| 8 | POST | `/cursos` | Crear curso |
| 9 | POST | `/cursos/{id}/inscripciones` | Inscribir (valida cupo y duplicados) |
| 10 | GET | `/cursos/{id}/estudiantes` | Roster del curso |

Swagger UI automático en `/docs`.

## Correr local

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn application:app --reload
# http://127.0.0.1:8000/docs
```

## Desplegar en Elastic Beanstalk

Requisitos: cuenta AWS, credenciales configuradas (`aws configure`) y EB CLI (`pip install awsebcli`).

```bash
# 1. Inicializar la aplicación (una vez)
eb init cursos-api --platform python-3.12 --region us-east-1

# 2. Crear el entorno (~5 min; crea EC2, ELB, ASG, Security Groups)
eb create cursos-api-dev --instance-types t3.micro

# 3. Verificar
eb status          # estado y CNAME del entorno
eb health          # verde = /health responde 200
eb open            # abre la URL; agrega /docs para Swagger

# 4. Desplegar cambios posteriores
eb deploy

# 5. Logs y consola web
eb logs
eb console
```

Prueba rápida contra el entorno:

```bash
URL=$(eb status | grep CNAME | awk '{print $2}')
curl http://$URL/health
curl http://$URL/estudiantes
```

## Blue/Green (despliegue sin interrupción, como en la clase)

```bash
eb clone cursos-api-dev -n cursos-api-green   # entorno paralelo
eb deploy cursos-api-green                     # nueva versión al green
# probar el green... y si todo está bien:
eb swap cursos-api-dev -n cursos-api-green     # intercambio de CNAME (ms)
```

## Qué creó AWS por debajo: CloudFormation

`eb create` no crea recursos directamente: genera un stack de CloudFormation (`awseb-e-xxxx-stack`, ~1.000 líneas de YAML) y CFN lo ejecuta. Puedes verlo en la consola → CloudFormation → *Template*. Contiene:

| Recurso | Rol |
|---|---|
| ALB + Listener :80 + Target Group | Entrada única; health check contra `/health` cada 15 s |
| 2 Security Groups encadenados | Internet → ELB:80; la EC2 solo acepta tráfico del ELB |
| Auto Scaling Group (min 1, max 4) | Instancias repartidas en us-east-1a/b/c |
| Launch Template | Molde de cada EC2: AMI AL2023, tipo de instancia, rol IAM, script de arranque |
| 2 alarmas CloudWatch + 2 scaling policies | CPU >70% → +1 instancia; <20% → −1 (vienen de `.ebextensions`) |
| WaitCondition (15 min) | La instancia debe reportar éxito o CFN revierte el stack |

`eb deploy` no recrea nada: solo cambia el parámetro `AppSource` (tu ZIP en S3) y el agente `cfn-hup` de cada instancia ejecuta los hooks de despliegue (pre → enact → post).

Anatomía completa del template real: `GUIA_ESTUDIO.html` §9.

## Bitácora del primer despliegue (síntomas normales)

| Síntoma | Diagnóstico |
|---|---|
| `Health: Grey`, `CNAME: UNKNOWN`, "There are no instances" | El entorno sigue creándose (~5 min). Gris = desconocido. En vivo: `eb events -f` |
| `eb open` no abre nada | Sin CNAME todavía no hay URL pública |
| Ctrl+C durante `eb create` | No cancela nada: CloudFormation sigue del lado de AWS |
| `GET /` → `{"detail":"Not Found"}` | ¡Buena señal! Responde FastAPI: el deploy funciona. `/` no es endpoint; usa `/health` o `/docs` |
| ¿Credenciales OK? | `aws sts get-caller-identity` antes de crear recursos |

## Limitaciones (a propósito, son lección)

- **Datos en memoria**: cada instancia tiene su propia copia; al escalar a 2+ instancias o reiniciar, los datos divergen/se pierden. Producción: RDS (PostgreSQL) o DynamoDB.
- **HTTP sin TLS**: producción requiere certificado ACM en el listener 443 del ELB.

## Costos y limpieza

`t3.micro` entra en capa gratuita, pero **el ELB no** (~$16 USD/mes). Al terminar el lab:

```bash
eb terminate cursos-api-dev   # borra TODOS los recursos del entorno
```

## Publicar en GitHub

El `.gitignore` incluido excluye `.elasticbeanstalk/` (artefactos locales del EB CLI — quien clone el repo corre su propio `eb init`), entornos virtuales y cachés.

```bash
git init && git add . && git commit -m "API FastAPI con 10 endpoints en Elastic Beanstalk"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
git push -u origin main
```

⚠️ **Nunca subas** volcados crudos del template de CloudFormation ni salidas de `eb logs`: contienen tu Account ID, IDs de red y URLs prefirmadas con tokens temporales (`X-Amz-Security-Token`).
