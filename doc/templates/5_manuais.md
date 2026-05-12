# Futuro e comercialización

## Promoción

A estratexia de captación de ***Musixest*** non se basea nun marketing masivo, senón nun enfoque de nicho técnico-pedagóxico para maximizar o retorno do investimento.

- **Marketing de Nicho (B2B - Business-to-business (Empresa a Empresa)):** Realización de demostracións técnicas directas ao persoal de administración de conservatorios e escolas de música. O argumento de venda centrarase na redución de custos operativos e a eliminación do soporte físico (papel) no intercambio de partituras.
- **Estratexia Inbound para o Persoal Docente (B2C - Business-to-consumer (Empresa a Consumidor)):** Creación dun blog técnico-musical optimizado para **SEO** (Optimización de Motores de Busca - *Search Engine Optimization*) que resolva problemas reais na aula (ex: "Como organizar partituras dixitais"). Isto atraerá a profesionais que actúen como prescritores do software dentro dos seus centros.
- **Plataformas Multimedia:** Uso de demostracións curtas en vídeo para amosar a fluidez da interface en dispositivos móbiles e o funcionamento do atril dixital, enfocándose na usabilidade **Mobile-First** (Prioridade Móbil).

## Modelo de Negocio

O modelo elixido é o **SaaS** (Software como Servizo - *Software as a Service*) baixo un esquema *Freemium*, o que garante ingresos recorrentes e escalabilidade técnica.

- **Plan Basic (Freemium):** De balde para o persoal docente particular. Inclúe funcionalidades básicas de xestión e un límite estrito de almacenamento de medios e número de alumnado. O obxectivo é reducir a barreira de entrada.
- **Plan Pro (Subscrición):** Cota mensual por volume de alumnado ou espazo en disco. Enfocado a centros que requiren xestión centralizada, auditoría de asistencia e maior capacidade no repositorio multimedia.
- **Xustificación fronte ao modelo "In-House":** Descartamos o desenvolvemento a medida ou instalación local para evitar a fragmentación de versións e os custos de mantemento técnico nos servidores dos clientes, centralizando todo nunha infraestrutura *dockerizada* e controlada por nós.

## Melloras Futuras

A arquitectura actual de ***Musixest*** foi deseñada como un bloque de construción para as seguintes evolucións:

- **PWA (Aplicación Web Progresiva - Progressive Web App) con Soporte Offline:** Implementación de *Service Workers* para permitir ao persoal docente pasar lista e consultar materiais en aulas sen cobertura WiFi, sincronizando a base de datos cando a conexión se recupere.
- **Módulo de IA (Intelixencia Artificial):** Integración de servizos para a análise automática do progreso do alumnado e a xeración de rutinas de estudo personalizadas baseadas nos erros detectados durante as clases.
- **Comunicación en Tempo Real via WebSockets:** Desenvolvemento dun chat interno seguro para substituír o uso de ferramentas externas (WhatsApp), mantendo o cumprimento do *RGPD* (Regulamento Xeral de Protección de Datos).
