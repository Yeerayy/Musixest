# Estudo preliminar - Anteproxecto: Musixest

## Descrición do proxecto

***Musixest*** é unha aplicación web deseñada para centralizar a xestión académica e operativa de centros de ensino musical.

O proxecto integra nunha plataforma única a xestión de persoas usuarias, a distribución de material didáctico e o control de asistencia, optimizando o fluxo de traballo entre a **Administración**, o **Profesorado** e o **Alumnado**.

### Orixe e xustificación do proxecto

A idea de ***Musixest*** nace dunha **experiencia persoal e profesional directa** no ámbito da docencia musical. Como parte do profesorado, identifiquei que a comunicación e o intercambio de materiais están fragmentados en ferramentas non específicas (*WhatsApp*, *Drive*, soportes físicos), o que provoca unha perda de produtividade e falta de seguimento pedagóxico.

O obxectivo do proxecto é profesionalizar este fluxo de traballo cunha ferramenta "*todo en un*" que permita automatizar tarefas administrativas, mantendo a atención do persoal docente na calidade pedagóxica para que o alumnado dispoña de un itinerario de aprendizaxe claro, dixitalizado e sempre accesible.

---

## Funcionalidades do proxecto

As seguintes funcionalidades son de implementación obrigatoria para garantir a viabilidade do produto mínimo viable (*MVP*):

- **Autenticación e roles:** Desenvolvemento de perfís diferenciados para a **Administración**, o **Profesorado** e o **Alumnado** con permisos granulares.
- **Xestión de grupos:** Creación, lectura, actualización e borrado (****CRUD***, Create, Read, Update, Delete*) completo para a organización de aulas, horarios e asignación de persoas matriculadas.
- **Repositorio de materiais:** Sistema de xestión para a carga e visualización de partituras en formato documento de formato portátil (****PDF***, Portable Document Format*) e reprodución de arquivos de audio en formato MPEG-1 Audio Layer III (*MP3*).
  - **Seguridade e Copyright:** Implementación de URLs efémeras e asinadas con validez temporal limitada. Este sistema garante que o material docente sexa accesible exclusivamente por usuarios autenticados, impedindo a distribución masiva de material fóra da plataforma.
- **Control de asistencia:** Rexistro dixitalizado en tempo real con *feedback* inmediato para o centro.

---

## Estudo de necesidades

### Proposta de valor respecto ao mercado

A diferenza das solucións existentes xenéricas como *Moodle* ou *Classroom*, a proposta de ***Musixest*** ofrece:

1. **Especialización Musical:** ***Musixest*** está deseñada especificamente para a dinámica dunha aula de música. Inclúe a xestión de arquivos de audio e partituras cun visor optimizado, eliminando a necesidade de saltar entre diferentes aplicacións (*Whatsapp*, Visores de PDF, etc.).
2. **Soberanía de datos e Transparencia:** Ao ser unha solución baseada en tecnoloxías abertas e autoxestionada (*Docker*, *Django*, etc.), o centro mantén o control total sobre os materiais e os datos do alumnado, evitando a comercialización de información de terceiros.
3. **Lixeireza e Usabilidade (Mobile-First):** A maioría das solucións actuais de xestión de conservatorios son softwares pesados, de escritorio e con interfaces obsoletas. ***Musixest*** aposta por unha aplicación de páxina única (*SPA*) deseñada para ser usada dende unha tablet no atril ou un dispositivo móbil, facilitando o rexistro de asistencia e a consulta de materiais en tempo real.
4. **Innovación e Escalabilidade:** A arquitectura de ***Musixest*** está deseñada de xeito modular, o que permite a futura integración de diversos servizos como o de Intelixencia Artificial (*IA*) para asistir na creación de rutinas de estudo mediante a interface de programación de aplicacións (*API*) de Gemini ou similares, situando o proxecto nunha posición de vantaxe tecnolóxica fronte á competencia.

### Persoas destinatarias

O público obxectivo está definido en tres colectivos clave:

- **Centros educativos:** Que precisan control loxístico e administrativo centralizado.
- **Profesorado especializado en música:** Profesionais (particulares ou de centros) que necesitan organizar os seus materiais e itinerarios pedagóxicos de xeito eficiente.
- **Alumnado:** Persoas que buscan un espazo dixital único para acceder ao seu material de estudo.

### Promoción

Para dar visibilidade ao proxecto, seguiranse as seguintes estratexias:

- **Marketing de contidos:** Creación de demostracións en redes sociais (*Instagram*/*TikTok*) enfocadas ao persoal docente.
- **Campañas en centros educativos:** Presentación directa en escolas de música e conservatorios da zona (Santiago, Ordes, Arzúa, etc.) mediante códigos de resposta rápida (*QR*) e obradoiros.

### Modelo de negocio

O proxecto operará baixo un modelo software como servizo (*SaaS*) e sustentarase mediante:

- **Subscricións para centros (*B2B*):** Cotas polo uso da plataforma para todo o seu persoal e alumnado.
- **Versión *Freemium*:** Acceso gratuíto para profesorado particular con límite de persoas usuarias.

---

## Requirimentos Técnicos

Para garantir a portabilidade e escalabilidade do sistema, utilizaranse as seguintes tecnoloxías:

1. **Infraestrutura e Despregamento**
   - **Contorna**: Aplicación multi-contedor orquestrada con `docker-compose`.
   - **Servidor:** Servidor privado virtual (****VPS***, Virtual Private Server*) `Linux` (Ubuntu/Debian con mínimo 4GB RAM e 20GB SSD).
   - **Almacenamento de Obxectos:** Servizo `Seaweedfs` (S3 compatible) que desacopla os arquivos multimedia da lóxica de aplicación.
   - **Persistencia**: Uso de volumes de Docker para protexer a base de datos e o repositorio de medios.
   - **Conectividade**: Despregamento en `musixest.net` con certificado de capa de sockets seguros (****SSL/TLS***, Secure Sockets Layer/Transport Layer Security*).
   - **Xestión do Proxecto:** Uso do repositorio de `GitLab` do ***IES San Clemente*** para o control de versións e o seguimento de tarefas mediante o *Issue Board*. Tamén se valora o uso de automatización de integración e entrega contínua (*CI/CD*) para optimizar o fluxo de traballo co despregamento no servidor Linux.

2. **Backend e Base de Datos (Lóxica de Negocio)**
   - **Backend**: Interface de programación de aplicacións de transferencia de estado representacional (****API REST***, Representational State Transfer*) construída con `Python 3.x` e `Django REST Framework` (*DRF*).
   - **Base de datos**: Sistema relacional `PostgreSQL` para a xestión de relacións complexas.
   - **Seguridade**: Autenticación mediante token de web JSON (*JWT*).
   - **Comunicación en tempo real (Experimental):** Uso de *Redis* como broker para posibles comunicacións asíncronas ou en tempo real (*WebSockets*) e optimización de consultas.
   - **Servizos de IA (Experimental):** Integración opcional coa *API de Gemini* para a xeración experimental de rutinas de estudio.

3. **Frontend (Interface de Persoa Usuaria)**
   - **Framework:** `Angular` como *SPA* para unha interface reactiva e lixeira.
   - **Estilos**: Utilizo o *framework* `Tailwind CSS` para un deseño *mobile-first* adaptativo e accesible.
   - **Librerías Multimedia**: Integración de visores de PDF e reprodutores de audio nativos optimizados para a web.
