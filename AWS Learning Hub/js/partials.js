/**
 * partials.js — injects the shared sidebar into any page with a placeholder,
 * and updates the active link. Avoids maintaining sidebar HTML in every file.
 */
(function () {
  'use strict';

  const MODULES = [
    { n: '01', t: 'Cloud Computing',      href: '01-cloud-computing.html' },
    { n: '02', t: 'AWS',                   href: '02-aws.html' },
    { n: '03', t: 'Serverless',            href: '03-serverless.html' },
    { n: '04', t: 'Sync vs Async',         href: '04-sync-vs-async.html' },
    { n: '05', t: 'AWS Lambda',            href: '05-lambda.html' },
    { n: '06', t: 'Docker',                href: '06-docker.html' },
    { n: '07', t: 'AWS SAM',               href: '07-sam.html' },
    { n: '08', t: 'CloudFormation',        href: '08-cloudformation.html' },
    { n: '09', t: 'template.yaml',         href: '09-template-yaml.html' },
    { n: '10', t: 'API Gateway',           href: '10-api-gateway.html' },
    { n: '11', t: 'IAM',                   href: '11-iam.html' },
    { n: '12', t: 'CloudWatch',            href: '12-cloudwatch.html' },
    { n: '13', t: 'Git',                   href: '13-git.html' },
    { n: '14', t: 'Deploy con SAM',        href: '14-deploy-sam.html' },
    { n: '15', t: 'DynamoDB',              href: '15-dynamodb.html' },
    { n: '16', t: 'SQS',                   href: '16-sqs.html' },
    { n: '17', t: 'SNS',                   href: '17-sns.html' },
    { n: '18', t: 'Cognito',               href: '18-cognito.html' },
    { n: '19', t: 'EventBridge',           href: '19-eventbridge.html' },
    { n: '20', t: 'Step Functions',        href: '20-step-functions.html' }
  ];

  function prefixFor() {
    return location.pathname.toLowerCase().includes('/pages/') ? '' : 'pages/';
  }

  function topPrefix() {
    return location.pathname.toLowerCase().includes('/pages/') ? '../' : '';
  }

  function buildSidebar() {
    const p = prefixFor();
    const top = topPrefix();
    const items = MODULES.map(m => (
      `<li><a href="${p}${m.href}"><span class="num">${m.n}</span><span>${m.t}</span></a></li>`
    )).join('');

    return `
      <div class="progress-block">
        <div class="progress-block__label">
          <span>Progreso</span>
          <span data-progress-label>0/20 · 0%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" data-progress-fill data-total="20"></div>
        </div>
      </div>

      <div class="sidebar__group">
        <div class="sidebar__label">General</div>
        <ul class="sidebar__nav">
          <li><a href="${top}index.html"><span class="num">🏠</span><span>Inicio</span></a></li>
          <li><a href="${top}roadmap.html"><span class="num">🗺️</span><span>Roadmap</span></a></li>
          <li><a href="${top}glossary.html"><span class="num">📖</span><span>Glosario</span></a></li>
          <li><a href="${top}quizzes.html"><span class="num">🎯</span><span>Quizzes</span></a></li>
        </ul>
      </div>

      <div class="sidebar__group">
        <div class="sidebar__label">Módulos</div>
        <ul class="sidebar__nav">${items}</ul>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const holder = document.querySelector('[data-sidebar]');
    if (holder) holder.innerHTML = buildSidebar();
  });
})();
