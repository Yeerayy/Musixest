# Estudo preliminar - Anteproxecto: Musixest

## Descrición do proxecto

**_Musixest_** é unha aplicación web deseñada para centralizar a xestión académica e operativa de centros de ensino musical.

O proxecto integra nunha plataforma única a xestión de usuarios, a distribución de material didáctico e o control de asistencia, optimizando o fluxo de traballo entre administración, docentes e alumnado.

### Orixe e xustificación do proxecto

A idea de **_Musixest_** nace dunha **experiencia persoal e profesional directa** no ámbito da docencia musical. Como profesor, identifiquei que a comunicación e o intercambio de materiais están fragmentados en ferramentas non específicas (_WhatsApp_, _Drive_, soportes físicos), o que provoca unha perda de produtividade e falta de seguimento pedagóxico.

O obxectivo do proxecto é profesionalizar este fluxo de traballo cunha ferramenta "todo en un" que permita automatizar tarefas administrativas, mantendo a atención do docente na calidade pedagóxica, e onde o alumno teña un itinerario de aprendizaxe claro, dixitalizado e sempre accesible.

---

## Funcionalidades do proxecto

As seguintes funcionalidades son de implementación obrigatoria para garantir a viabilidade do _MVP_:

- **Autenticación e roles:** Desenvolvemento de perfís diferenciados para Administrador, Profesorado e Alumnado con permisos granulares.
- **Xestión de grupos:** _CRUD_ completo para a organización de aulas, horarios e asignación de alumnos.
- **Repositorio de materiais:** Sistema de xestión para a subida e visualización de partituras (PDF) e reprodución de arquivos de audio (MP3).
- **Control de asistencia:** Rexistro dixitalizado en tempo real con feedback inmediato para o centro.

---

## Estudo de necesidades

### Proposta de valor respecto ao mercado

A diferenza das solucións existentes xenéricas como _Moodle_ ou _Classroom_, a proposta de **_Musixest_** ofrece:

1. **Especialización Musical:** **_Musixest_** está deseñada especificamente para a dinámica dunha aula de música. Inclúe a xestión de arquivos de audio e partituras cun visor optimizado, eliminando a necesidade de saltar entre diferentes aplicacións (_Whatsapp_, Visores de PDF, etc.).
2. **Soberanía de datos e Transparencia:** Ao ser unha solución baseada en tecnoloxías abertas e autoxestionada (**Docker**, **Django**, etc.), o centro mantén o control total sobre os materiais e os datos do alumnado, evitando a comercialización de información de terceiros.
3. **Lixeireza e Usabilidade (Mobile-First):** A maioría das solucións actuais de xestión de conservatorios son softwares pesados, de escritorio e con interfaces obsoletas. **_Musixest_** aposta por unha _SPA_ deseñada para ser usada dende unha tablet no atril ou un móbil, facilitando o rexistro de asistencia e a consulta de materiais en tempo real durante a clase.
4. **Innovación e Escalabilidade:** A arquitectura de **_Musixest_** está deseñada de xeito modular, o que permite a futura integración de servizos de Intelixencia Artificial (como Gemini API) para asistir na creación de rutinas de estudo, situando o proxecto nunha posición de vantaxe tecnolóxica fronte á competencia.

### Persoas destinatarias

O público obxectivo está definido en tres colectivos clave:

- **Centros educativos:** Que precisan control loxístico e administrativo centralizado.
- **Docentes de música:** Profesionais (particulares ou de centros) que necesitan organizar os seus materiais e itinerarios pedagóxicos de xeito eficiente.
- **Alumnado:** Usuarios que buscan un espazo dixital único para acceder ao seu material de estudo.

### Promoción

Para dar visibilidade ao proxecto, seguiranse as seguintes estratexias:

- **Marketing de contidos:** Creación de demostracións en redes sociais (_Instagram_/_TikTok_) enfocadas aos profesores.
- **Campañas en centros educativos:** Presentación directa en escolas de música e conservatorios da zona (Santiago, Ordes, Arzúa, etc.) mediante códigos QR e obradoiros.

### Modelo de negocio

O proxecto operará baixo un modelo _SaaS_ (Software as a Service) mediante:

- **Subscricións para centros (B2B):** As escolas pagarán unha cota mensual/anual polo uso da plataforma para todos os seus alumnos e profesores.
- **Versión Freemium:** Acceso gratuíto para profesores particulares cun límite de alumnos.

---

## Requirimentos

Para garantir a portabilidade e escalabilidade do sistema, utilizaranse as seguintes tecnoloxías:

1. **Infraestrutura e Despregamento**
    - **Entorno**: Aplicación multi-contedor orquestrada con `docker-compose`.

    - **Servidor:** VPS Linux (Ubuntu/Debian), con mínimo 2GB RAM e 20GB SSD.

    - **Persistencia**: Uso de volumes de Docker para protexer a base de datos e o repositorio de medios.

    - **Conectividade**: Despregamento en `musixest.net` con certificado SSL (HTTPS).

    - **Xestión do Proxecto:** Uso do repositorio de **GitLab** do **_IES San Clemente_** para o control de versións e o seguimento de tarefas mediante o _Issue Board_. Tamén se valora o uso de automatización _CI/CD_ para optimizar o fluxo de traballo co despregamento no servidor Linux.

2. **Backend e Base de Datos (Lóxica de Negocio)**
    - **Backend**: API REST construída con **Python 3.x** e **Django REST Framework**.

    - **Base de datos**: Sistema relacional **PostgreSQL** para a xestión de relacións complexas.

    - **Seguridade**: Autenticación mediante **JWT**.

    - **Servizos de IA (Experimental):** Integración opcional coa _API de Gemini_ para a xeración experimental de rutinas de estudio.

3. **Frontend (Interface de Usuario)**
    - **Framework:** **Vue.js** (_SPA_) para unha interface reactiva e lixeira.

    - **Estilos**: **Tailwind CSS** para un deseño _mobile-first_ adaptativo e accesible.

    - **Librerías Multimedia**: Integración de visores de PDF e reprodutores de audio nativos optimizados para a web.
