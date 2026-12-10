# Temario (resumen de los planes de estudio de Juan)

Tres planes de 12 semanas, ~1 h diaria. Planes completos en Claude:
[Diseño de sistemas](https://claude.ai/artifact/8XVbPEZPgaPQTpsCwQAmhb) ·
[AWS y nube](https://claude.ai/artifact/NhRmg8qanjTrwaqnDdV1A6) ·
[Estructuras de datos y algoritmos](https://claude.ai/artifact/BtrMXjSSLuBVj4DYtZ4Txn)

Cada semana es candidata a una lección interactiva del sitio.

## Diseño de sistemas (track `diseno-sistemas`)

Recursos base: System Design Primer, Hello Interview, DDIA 2.ª ed., Alex Xu / ByteByteGo, Google SRE Book.

| Semana | Tema | Conceptos | Práctica |
| --- | --- | --- | --- |
| 1 | Fundamentos | Requisitos funcionales vs no funcionales, latencia vs throughput, escalado vertical vs horizontal, CAP, estimaciones back-of-the-envelope | Plantilla de entrevista |
| 2 | Redes | HTTP/TLS, TCP vs UDP, DNS, **load balancers** (L4 vs L7, algoritmos, health checks), reverse proxy, REST | URL Shortener |
| 3 | APIs y tiempo real | GraphQL, gRPC, polling / long polling / SSE / WebSockets, API Gateway | Pastebin |
| 4 | Bases de datos I | SQL vs NoSQL, índices B-tree vs LSM-tree, ACID y aislamiento, normalización | URL Shortener con BD justificada |
| 5 | Bases de datos II | Replicación, sharding (rango vs hash), consistent hashing | File Storage (Dropbox) |
| 6 | Caché y CDN | Cache-aside, write-through, write-behind, LRU/LFU/TTL, Redis, CDN push vs pull | Rate Limiter |
| 7 | Sistemas distribuidos | Fallos parciales, relojes, CAP/PACELC, consistencia fuerte vs eventual, Raft, quórums | Chat (WhatsApp) |
| 8 | Colas y eventos | Queues vs pub/sub, Kafka, semánticas de entrega, idempotencia, DLQ | Notification System |
| 9 | Microservicios | Service discovery, circuit breaker, bulkhead, sagas, CQRS, event sourcing | E-commerce |
| 10 | Confiabilidad y seguridad | Failover, retries con backoff y jitter, JWT/OAuth/OIDC, logs/métricas/trazas, SLI/SLO/SLA | Job Scheduler distribuido |
| 11 | Integradora I | Fan-out on write vs read, transcoding, CDN | News Feed, YouTube |
| 12 | Integradora II | Geohash, quadtree, matching en tiempo real | Uber, simulacros |

Plantilla de entrevista: requisitos → estimación → entidades → API → diseño de alto nivel → profundización (cuellos de botella, fallos, trade-offs).

## AWS y nube (track `aws`)

Enfoque: practicar en local (LocalStack, Moto, SAM CLI, DynamoDB Local, Docker) de lunes a jueves y desplegar en AWS real el viernes.

| Semana | Tema | Servicios | Concepto de diseño |
| --- | --- | --- | --- |
| 1 | Fundamentos de la nube | Regiones, AZ, responsabilidad compartida, precios, CLI, S3 estático | Disponibilidad |
| 2 | Identidad y seguridad | IAM, Identity Center, KMS, Secrets Manager | Auth |
| 3 | Redes | VPC, subredes, rutas, IGW, NAT, Security Groups, NACL, Route 53 | DNS, aislamiento |
| 4 | Cómputo y escalado | EC2, Auto Scaling Groups, **ALB** | Escalado horizontal, load balancers |
| 5 | Almacenamiento y CDN | S3, EFS, CloudFront | CDN |
| 6 | Bases de datos y caché | RDS, Aurora, DynamoDB, ElastiCache | Replicación, particionado, caché |
| 7 | Serverless y mensajería | Lambda, API Gateway, SQS, SNS, EventBridge, Step Functions | Colas, pub/sub |
| 8 | Contenedores | Docker, ECR, ECS Fargate | Servicios sin estado |
| 9 | Kubernetes | Pods, Deployments, Services, Ingress, EKS | Orquestación |
| 10 | Infraestructura como código | Terraform, CloudFormation, CDK | Entornos reproducibles |
| 11 | CI/CD | GitHub Actions con OIDC, rolling, blue/green, canary | Despliegues sin caída |
| 12 | Observabilidad y costos | CloudWatch, X-Ray, CloudTrail, Cost Explorer, Well-Architected | SLO, costo |

Este sitio puede desplegarse en AWS (Amplify o S3 + CloudFront) como práctica del plan.

## Estructuras de datos y algoritmos (track `algoritmos`)

Organizado por patrones; problemas de NeetCode 150. Ideal para visualizaciones paso a paso.

| Semana | Patrón | Problemas ejemplo |
| --- | --- | --- |
| 1 | Big-O, arreglos y hashing | Two Sum, Group Anagrams, Top K Frequent |
| 2 | Two pointers y sliding window | 3Sum, Container With Most Water, Longest Substring Without Repeating |
| 3 | Stack y binary search | Valid Parentheses, Daily Temperatures, Koko Eating Bananas |
| 4 | Linked lists | Reverse List, Linked List Cycle (fast/slow), LRU Cache |
| 5 | Árboles I (DFS) | Invert Tree, Max Depth, Diameter |
| 6 | Árboles II (BFS, BST) | Level Order, Validate BST, Kth Smallest |
| 7 | Heaps y tries | Kth Largest, Find Median from Data Stream, Implement Trie |
| 8 | Backtracking | Subsets, Permutations, Combination Sum, N-Queens |
| 9 | Grafos | Number of Islands, Rotting Oranges, Course Schedule (topológico), union-find |
| 10 | DP 1-D | Climbing Stairs, House Robber, Coin Change, LIS |
| 11 | DP 2-D y greedy | Unique Paths, LCS, Edit Distance, Kadane, Jump Game |
| 12 | Intervalos y grafos avanzados | Merge Intervals, Dijkstra, Prim/Kruskal |
