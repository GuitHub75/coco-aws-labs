/**
 * search-index.js — static, in-memory search index for the platform.
 * Add/edit entries here when adding modules or glossary items.
 */
window.AWS_LH_SEARCH_INDEX = [
  // Modules
  { title: '01. Introducción a Cloud Computing', url: 'pages/01-cloud-computing.html', kind: 'Módulo', tags: 'cloud iaas paas saas modelos servicio' },
  { title: '02. AWS — La nube de Amazon',         url: 'pages/02-aws.html',            kind: 'Módulo', tags: 'aws regions availability zones consola cli' },
  { title: '03. Serverless',                      url: 'pages/03-serverless.html',      kind: 'Módulo', tags: 'serverless faas beneficios cold start' },
  { title: '04. Sincrónico vs Asincrónico',        url: 'pages/04-sync-vs-async.html',   kind: 'Módulo', tags: 'sync async patrones comunicacion' },
  { title: '05. AWS Lambda',                      url: 'pages/05-lambda.html',           kind: 'Módulo', tags: 'lambda handler runtime event context response' },
  { title: '06. Docker',                          url: 'pages/06-docker.html',           kind: 'Módulo', tags: 'docker contenedores imagen registry' },
  { title: '07. AWS SAM',                         url: 'pages/07-sam.html',              kind: 'Módulo', tags: 'sam build local invoke deploy validate' },
  { title: '08. CloudFormation',                  url: 'pages/08-cloudformation.html',   kind: 'Módulo', tags: 'cloudformation iac stack change sets outputs' },
  { title: '09. template.yaml',                   url: 'pages/09-template-yaml.html',    kind: 'Módulo', tags: 'sam template globals resources properties' },
  { title: '10. API Gateway',                     url: 'pages/10-api-gateway.html',      kind: 'Módulo', tags: 'api gateway http rest stages authorizers' },
  { title: '11. IAM',                             url: 'pages/11-iam.html',              kind: 'Módulo', tags: 'iam users groups roles policies least privilege' },
  { title: '12. CloudWatch',                      url: 'pages/12-cloudwatch.html',       kind: 'Módulo', tags: 'cloudwatch logs metrics alarms observability' },
  { title: '13. Git',                             url: 'pages/13-git.html',              kind: 'Módulo', tags: 'git workflow conventional commits pull request' },
  { title: '14. Deploy con SAM',                  url: 'pages/14-deploy-sam.html',       kind: 'Módulo', tags: 'deploy sam guided pipeline production' },
  { title: '15. DynamoDB',                        url: 'pages/15-dynamodb.html',         kind: 'Módulo', tags: 'dynamodb nosql pk sk gsi lsi single table' },
  { title: '16. SQS',                             url: 'pages/16-sqs.html',              kind: 'Módulo', tags: 'sqs cola fifo standard dlq retry' },
  { title: '17. SNS',                             url: 'pages/17-sns.html',              kind: 'Módulo', tags: 'sns pub sub topic fan out notification' },
  { title: '18. Cognito',                         url: 'pages/18-cognito.html',          kind: 'Módulo', tags: 'cognito user pool identity pool jwt oauth' },
  { title: '19. EventBridge',                     url: 'pages/19-eventbridge.html',      kind: 'Módulo', tags: 'eventbridge bus rules schema events' },
  { title: '20. Step Functions',                  url: 'pages/20-step-functions.html',   kind: 'Módulo', tags: 'step functions state machine asl standard express' },

  // Top pages
  { title: 'Roadmap de aprendizaje',              url: 'roadmap.html',                    kind: 'Guía',     tags: 'roadmap ruta camino niveles' },
  { title: 'Glosario AWS',                        url: 'glossary.html',                   kind: 'Referencia', tags: 'glosario terminos vocabulario' },
  { title: 'Quizzes',                             url: 'quizzes.html',                    kind: 'Práctica', tags: 'quiz test evaluacion practica' },

  // Concept shortcuts
  { title: 'Handler de Lambda',                   url: 'pages/05-lambda.html#handler',    kind: 'Concepto', tags: 'lambda handler entrypoint' },
  { title: 'Event / Context / Response',          url: 'pages/05-lambda.html#event',      kind: 'Concepto', tags: 'lambda event context response' },
  { title: 'sam build / validate / deploy',       url: 'pages/07-sam.html#comandos',      kind: 'Concepto', tags: 'sam cli comandos build deploy' },
  { title: 'CloudFormation Change Sets',          url: 'pages/08-cloudformation.html#change-sets', kind: 'Concepto', tags: 'change sets cloudformation preview' },
  { title: 'Políticas IAM',                       url: 'pages/11-iam.html#policies',      kind: 'Concepto', tags: 'iam policies json principal action resource' },
  { title: 'CloudWatch Logs',                     url: 'pages/12-cloudwatch.html#logs',   kind: 'Concepto', tags: 'cloudwatch logs group stream metric filter' }
];
