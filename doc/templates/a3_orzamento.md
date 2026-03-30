# Planificación

A planificación estratéxica de Musixest busca asegurar a entrega dun *MVP* (Produto Mínimo Viable) funcional, dockerizado e seguro antes da data final de defensa.

## Recursos

Para o desenvolvemento deste sistema, identificamos os seguintes recursos esenciais:

### Recursos Humanos

- **Desenvolvedor/a Full-stack e Experto/a en Dominio:** Unha única persoa encargada de todo o ciclo de vida do software, achegando ademais o coñecemento pedagóxico do ensino musical.

### Recursos Materiais (Hardware e Infraestrutura)

- **Posto de traballo:** Equipo informático valorado en 750,00 € e mobiliario de oficina de 150,00 €.
- **Servidor de Produción:** *VPS* (Servidor Privado Virtual) con sistema operativo `Linux` (Ubuntu/Debian) e un mínimo de 4GB de RAM (Memoria de Acceso Aleatorio) para soportar a carga dos colectores de `Docker`.
- **Almacenamento de Obxectos:** Servizo `Seaweedfs` (compatible co protocolo S3) para desacoplar os ficheiros multimedia da lóxica do servidor.

### Recursos Software

- **Backend:** `Python 3.x` co `DRF` (Django REST Framework).
- **Frontend:** `Angular` como *SPA* (Aplicación de Páxina Única) e `Tailwind CSS` para o deseño *Mobile-First* (Prioridade Móbil).
- **Base de Datos:** `PostgreSQL` para a persistencia de datos relacionais.
- **Xestión:** Repositorio en `GitLab` para o control de versións e o *Issue Board* (Taboleiro de Incidencias) para a metodoloxía áxil.

## Cronograma

O proxecto estrutúrase en fases incrementais seguindo o calendario oficial do IES San Clemente para o período de marzo a xuño de 2026.

![Cronograma Musixest](../img/Cronograma.png)

## Orzamento

O custo total do proxecto cuantifica todos os recursos utilizados, incluíndo o tempo de desenvolvemento, para dar un valor real á actividade.

## Gastos de Desenvolvemento (Operativos)

- **Soldo Autónomo:** 20€/hora x 100 horas = 2.000,00 €.
- **Seguridade Social (Autónomo):** Tarifa plana de 80€ x 3 meses = 240,00 €.
- **Subministracións e Servizos:**
  - Luz e Auga: 50,00 €.
  - Conexións (Internet/Teléfono): 20,00 €.
  - Xestoría: 30,00 €.
  - Material de oficina: 10,00 €.
- **Investimentos Iniciais e Constitución**
  - Equipamento Informático: 750,00 €.
  - Mobiliario: 150,00 €.
  - Gastos de Constitución (Notario): 100,00 €.

***TOTAL INVESTIMENTOS E GASTOS: 3.350,00 €.***

## Financiamento

- **Achegas propias:** 200,00 € (capital inicial para gastos correntes).
- **Achega de bens:** O resto do investimento (equipos e mobiliario) son bens xa dispoñibles pola persoa promotora.
