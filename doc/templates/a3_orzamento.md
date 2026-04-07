# Planificación

A planificación estratéxica de Musixest busca asegurar a entrega dun *MVP* (Produto Mínimo Viable) funcional, dockerizado e seguro antes da data final de defensa.

## Recursos

Para o desenvolvemento deste sistema, identificamos os seguintes recursos esenciais:

### Recursos Humanos

- **Desenvolvemento Full-stack e Experto en Dominio:** Asumo o rol de única persoa responsable de todo o ciclo de vida do software, ademais, a miña experiencia como docente de percusión permíteme deseñar a lóxica de negocio con precisión pedagóxica.

### Recursos Materiais

- **Posto de traballo:** Equipo informático valorado en 750,00 € e mobiliario de oficina de 150,00 €.
- **Servidor de Produción:** *VPS* (Servidor Privado Virtual) con sistema operativo `Linux` (Ubuntu/Debian) e un mínimo de 4GB de RAM (Memoria de Acceso Aleatorio) para soportar a carga dos contedores de `Docker` de uns 15€-20€ ao mes.
- **Almacenamento de Obxectos:** Servizo `Seaweedfs` (compatible co protocolo S3) para desacoplar os ficheiros multimedia da lóxica do servidor.

### Recursos Software

- **Stack Tecnolóxico:** O Backend constrúese con `Python` e DRF (`Django REST Framework`). O Frontend desenvólvese en `Angular` (SPA - Single Page Application) con `Tailwind CSS`.
- **Persistencia e Control:** Emprego `PostgreSQL` como base de datos relacional e `GitLab` para a xestión do *Issue Board* (Taboleiro de Incidencias) e o control de versións.

## Cronograma

O proxecto estrutúrase en fases incrementais seguindo o calendario oficial do IES San Clemente para o período de marzo a xuño de 2026.

![Cronograma Musixest](../img/Cronograma.png)

## Orzamento

O custo total do proxecto cuantifica todos os recursos utilizados, incluíndo o tempo de desenvolvemento, para dar un valor real á actividade.

## Gastos de Desenvolvemento

| Gastos de Desenvolvemento             | Coste       |
| ------------------------------------- | ----------- |
| Soldo                                 | 1.680 €     |
| Seguridade Social                     | 240 €       |
| Subministracións e Servizos           | 170€        |
| Investimentos Iniciais e Constitución | 1.000 €     |
| **TOTAL**                             | **3.090 €** |

### Desglose

- **Soldo:** 20€/hora x 84 horas = 1.680,00 €.
- **Seguridade Social (Autónomo):** Tarifa plana de 80€ x 3 meses = 240,00 €.
- **Subministracións e Servizos:**
  - Luz e Auga: 50,00 €.
  - Conexións (Internet/Teléfono): 20,00 €.
  - Aloxamento VPS: 20€ x 3 meses = 60,00 €.
  - Xestoría: 30,00 €.
  - Material de oficina: 10,00 €.
  - **Total: 170,00€**.

- **Investimentos Iniciais e Constitución**
  - Equipamento Informático: 750,00 €.
  - Mobiliario: 150,00 €.
  - Gastos de Constitución (Notario): 100,00 €.

***TOTAL INVESTIMENTOS E GASTOS: 3.090,00 €.***

## Financiamento

- **Achegas propias:** 200,00 € para gastos correntes.
- **Achega de bens:** O resto do capital loxístico (equipos e mobiliario) correspóndese con bens que xa posúo e que afecto á actividade.
