# Análise: Requirimentos do sistema

## Descrición xeral

O obxectivo de ***Musixest*** é centralizar nunha única plataforma web a xestión académica e operativa de centros de ensino musical. A aplicación busca solucionar a fragmentación actual, onde a comunicación e o intercambio de materiais dependen de ferramentas non específicas como `WhatsApp` ou `Drive`.

Mediante unha arquitectura baseada en *API REST* (Interface de Programación de Aplicacións de Transferencia de Estado Representacional) e un deseño *Mobile-First* (Prioridade Móbil), o sistema permite automatizar tarefas administrativas para que o persoal docente poida centrarse na calidade pedagóxica e o alumnado dispoña dun itinerario de aprendizaxe dixitalizado e sempre accesible.

## Tipos de persoas usuarias e permisos

- **Administración:**  Acceso total ao sistema. Xestión de altas e baixas de persoal docente e alumnado, creación de grupos, configuración de horarios e supervisión global da asistencia.
- **Persoal Docente:** Xestión dos seus grupos asignados. Capacidade para subir materiais (partituras e audio) ao repositorio, rexistrar a asistencia en tempo real e consultar e modificar o itinerario pedagóxico do seu alumnado.
- **Alumnado**: Acceso de lectura aos materiais compartidos polo seu persoal docente e consulta do seu propio rexistro de asistencia e progreso.
- **Acceso Anónimo:** O sistema debe impedir calquera acceso a datos ou materiais sen unha autenticación previa válida.

## Requirimentos

### Requerimentos Funcionais (RF)

Os RF (Requirimentos Funcionais) describen as operacións específicas que o sistema debe permitir. Para o *MVP* (Produto Mínimo Viable), os mínimos son:

- **RF1 - Autenticación Segura:** O sistema debe permitir o acceso mediante JWT (*JSON Web Token*) para sesións sen estado en SPA (*Single Page Application*).
- **RF2 - Xestión de Grupos (CRUD):** A administración debe poder realizar o CRUD (*Create, Read, Update, Delete*) de aulas, materias e asignación de persoas matriculadas.
- **RF3 - Repositorio Multimedia:** O sistema debe xestionar a carga e visualización de PDF (*Portable Document Format*) e reprodución de MP3 (*MPEG-1 Audio Layer III*).
- **RF4 - Control de Asistencia:** O persoal docente debe poder marcar a asistencia dende dispositivos móbiles con feedback inmediato para a administración.
- **RF5 - Visor de Partituras:** O Alumnado debe poder visualizar ficheiros PDF sen necesidade de descargalos localmente, mantendo a integridade do material.
- **RF6 - Notificacións de Asistencia:** O sistema debe xerar un rexistro inmediato que a Administración poida consultar para detectar faltas reiteradas.

### Requerimentos Non Funcionais (RNF)

Os RNF (Requirimentos Non Funcionais) definen as calidades e restricións do sistema:

- **RNF1 - Portabilidade:** O sistema debe estar totalmente dockerizado para facilitar o seu despregamento en calquera VPS (*Virtual Private Server*).
- **RNF2 - Seguridade e Copyright:** Uso de URLs (*Uniform Resource Locators*) asinadas e efémeras para garantir que os materiais protexidos non sexan accesibles fóra da plataforma.
- **RNF3 - Persistencia e Backups:** Uso de volumes de `Docker` para asegurar que a base de datos `PostgreSQL` e os materiais en `Seaweedfs` non se perdan en caso de reinicio do colector.
- **RNF4 - Responsividade (Mobile-First):** A interface debe ser totalmente adaptativa para o seu uso en tablets no atril ou dispositivos móbiles.
- **RNF5 - Usabilidade e Accesibilidade:** A interface en `Angular` e `Tailwind CSS` debe cumprir con estándares de contraste e facilitar a navegación táctil para o persoal docente que estea dando clase.
- **RNF6 - Escalabilidade modular:** A arquitectura debe permitir a futura integración de servizos de *IA* (Intelixencia Artificial) ou comunicación en tempo real.
