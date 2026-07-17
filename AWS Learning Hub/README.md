# AWS Learning Hub

> Plataforma educativa interactiva para aprender **AWS de cero a nivel profesional**.

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](.)
[![License](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![Static site](https://img.shields.io/badge/stack-vanilla%20HTML%2FCSS%2FJS-orange)](.)

AWS Learning Hub es un curso completo, gratuito y de código abierto que documenta —
en forma interactiva, con laboratorios y quizzes — todo lo que necesitás para diseñar,
construir y desplegar aplicaciones serverless empresariales en AWS.

Sitio inspirado en la pedagogía de **AWS Skill Builder** y **Microsoft Learn**:
teoría concisa → analogía → diagrama → código → caso de uso → laboratorio → quiz.

---

## Tabla de contenidos

- [¿Qué incluye?](#qué-incluye)
- [Empezar](#empezar)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Módulos](#módulos)
- [Ejecución local](#ejecución-local)
- [Publicar en GitHub Pages](#publicar-en-github-pages)
- [Convenciones](#convenciones)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

---

## ¿Qué incluye?

- **20 módulos** guiados desde Cloud Computing hasta Step Functions.
- **40+ diagramas** en Mermaid.js (arquitectura, flujos, secuencia).
- **60+ ejemplos de código** listos para copiar (YAML/SAM, JavaScript, Python, JSON, Bash).
- **20 laboratorios paso a paso** con comandos ejecutables y resultado esperado.
- **20 quizzes** interactivos con feedback inmediato + página consolidada.
- **Roadmap visual** con fases claras.
- **Glosario** buscable de terminología AWS.
- **Dark / light mode**, buscador global (<kbd>/</kbd>), sidebar sticky, breadcrumbs, barra de progreso.
- 100% **HTML5 + CSS3 + JavaScript ES2022 vanilla**. Sin frameworks. Sin build step.

## Empezar

Abrí [`index.html`](./index.html) en tu navegador — no requiere servidor.
Para producción, publicalo en GitHub Pages (ver más abajo).

**Ruta recomendada:**
1. Leé el [roadmap](./roadmap.html) para entender la ruta completa.
2. Empezá por el [Módulo 01 · Cloud Computing](./pages/01-cloud-computing.html).
3. Al final de cada módulo hacés el lab y respondés el quiz.
4. Usá el buscador (<kbd>/</kbd>) para saltar a cualquier concepto.

## Estructura del proyecto

```text
aws-learning-hub/
├── index.html                  # Landing con módulos y CTA
├── roadmap.html                # Ruta visual de aprendizaje
├── glossary.html               # Glosario buscable
├── quizzes.html                # Todos los quizzes en un lugar
├── pages/                      # Módulos 01–20
│   ├── 01-cloud-computing.html
│   ├── 02-aws.html
│   ├── …
│   └── 20-step-functions.html
├── css/
│   ├── main.css                # Aggregator (imports)
│   ├── variables.css           # Design tokens (colores, spacing, radii)
│   ├── base.css                # Reset + defaults
│   ├── layout.css              # App shell, sidebar, topbar
│   ├── components.css          # Cards, callouts, quiz, roadmap, etc.
│   └── prism-theme.css         # Syntax highlighting AWS palette
├── js/
│   ├── app.js                  # Entry: smooth scroll, Prism trigger
│   ├── theme.js                # Dark/light toggle + persistence
│   ├── partials.js             # Injects the sidebar HTML
│   ├── sidebar.js              # Drawer + active link + progress
│   ├── search-index.js         # Static search dataset
│   ├── search.js               # Client-side search UI
│   ├── copy-code.js            # "Copiar" en code blocks
│   ├── quiz.js                 # Componente de quiz interactivo
│   └── mermaid-init.js         # Configura Mermaid.js con el theme
├── assets/                     # Iconos, imágenes
├── diagrams/                   # Fuentes de diagramas (opcional)
└── README.md
```

## Módulos

| # | Módulo | Nivel | Duración |
| :-: | :-- | :--: | :--: |
| 01 | [Cloud Computing](./pages/01-cloud-computing.html) | Principiante | 20 min |
| 02 | [AWS](./pages/02-aws.html) | Principiante | 25 min |
| 03 | [Serverless](./pages/03-serverless.html) | Principiante | 20 min |
| 04 | [Sync vs Async](./pages/04-sync-vs-async.html) | Principiante | 22 min |
| 05 | [AWS Lambda](./pages/05-lambda.html) | Intermedio | 40 min |
| 06 | [Docker](./pages/06-docker.html) | Intermedio | 30 min |
| 07 | [AWS SAM](./pages/07-sam.html) | Intermedio | 45 min |
| 08 | [CloudFormation](./pages/08-cloudformation.html) | Intermedio | 35 min |
| 09 | [template.yaml](./pages/09-template-yaml.html) | Intermedio | 30 min |
| 10 | [API Gateway](./pages/10-api-gateway.html) | Intermedio | 35 min |
| 11 | [IAM](./pages/11-iam.html) | Intermedio | 40 min |
| 12 | [CloudWatch](./pages/12-cloudwatch.html) | Intermedio | 30 min |
| 13 | [Git](./pages/13-git.html) | Intermedio | 25 min |
| 14 | [Deploy con SAM](./pages/14-deploy-sam.html) | Intermedio | 30 min |
| 15 | [DynamoDB](./pages/15-dynamodb.html) | Avanzado | 45 min |
| 16 | [SQS](./pages/16-sqs.html) | Intermedio | 30 min |
| 17 | [SNS](./pages/17-sns.html) | Intermedio | 25 min |
| 18 | [Cognito](./pages/18-cognito.html) | Avanzado | 35 min |
| 19 | [EventBridge](./pages/19-eventbridge.html) | Avanzado | 30 min |
| 20 | [Step Functions](./pages/20-step-functions.html) | Avanzado | 40 min |

## Ejecución local

**Opción A — Abrir directo:** doble click sobre `index.html`.
Todo funciona salvo, en algunos navegadores, la carga de módulos por `file://`.

**Opción B — Servidor estático (recomendado):**

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js
npx serve .

# Con PHP
php -S localhost:8000
```

Abrí <http://localhost:8000>.

## Publicar en GitHub Pages

1. Subí el repo a GitHub (`git push origin main`).
2. Configuración → Pages → Source: `Deploy from a branch`.
3. Branch: `main`, folder: `/ (root)`.
4. Guardar. En 1-2 minutos vas a tener la URL pública.

> El archivo `.nojekyll` desactiva el procesamiento de Jekyll para que las carpetas
> que empiezan con guion bajo (si las agregaras) sigan sirviéndose.

## Convenciones

### Commits — Conventional Commits

```text
<type>(<scope>): <summary>

[optional body]
[optional footer]
```

Tipos comunes: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`.

Ejemplos:
```text
feat(quiz): agregar componente interactivo con feedback
fix(sidebar): corregir link activo en modo móvil
docs(lambda): expandir sección de cold starts
```

### Estilo de código

- HTML5 semántico, ARIA donde aplique.
- CSS: variables en `variables.css`, BEM-lite en componentes, mobile-first.
- JS: ES2022, IIFE por archivo para aislar scope, JSDoc opcional en funciones públicas.
- Nada de dependencias npm — solo CDN para Mermaid y Prism.

### Accesibilidad

- Contraste ≥ 4.5:1 (light y dark).
- `skip-link`, `focus-visible` visible, `aria-label` en botones sin texto.
- `prefers-reduced-motion` respetado.

## Contribuir

1. Fork del repo.
2. `git checkout -b feature/mi-mejora`
3. Cambios + `git commit -m "feat(alcance): descripción"`
4. `git push origin feature/mi-mejora`
5. Abrir Pull Request describiendo el porqué.

Toda mejora es bienvenida: correcciones, nuevos ejemplos, traducciones, mejor accesibilidad.

## Licencia

MIT © 2026 · Uso libre para aprender y enseñar.
