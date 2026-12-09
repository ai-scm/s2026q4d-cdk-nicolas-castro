# Ejercicio de CDK

App sencilla de **AWS CDK v2 en TypeScript** basada en el tutorial oficial
[Create your first AWS CDK app](https://docs.aws.amazon.com/cdk/v2/guide/hello-world.html),
ampliada con un bucket S3 que contiene un archivo `hola-mundo.txt`.

CDK no despliega directamente: **convierte el código TypeScript en una plantilla de
CloudFormation** (`cdk synth`) y luego CloudFormation crea los recursos (`cdk deploy`).

## Qué se creó

```
CDK/
└── hello-cdk/                  ← proyecto generado con `cdk init app --language typescript`
    ├── bin/hello-cdk.ts        ← punto de entrada: crea la App y el stack HelloCdkStack
    ├── lib/hello-cdk-stack.ts  ← AQUÍ se definen los recursos (Lambda + S3)
    ├── test/hello-cdk.test.ts  ← tests que verifican la plantilla generada
    ├── .env.example            ← plantilla de credenciales (copiar a .env)
    ├── cdk.json                ← le dice al CDK CLI cómo ejecutar la app
    └── package.json            ← dependencias y scripts (npm run deploy, etc.)
```

### Recursos del stack `HelloCdkStack`

| Recurso | Para qué |
|---|---|
| **Lambda** `HelloWorldFunction` | Responde `"Hello World!"` (igual que el tutorial). |
| **Function URL** | URL pública para invocar la Lambda con `curl`. Se muestra como output `myFunctionUrlOutput`. |
| **Bucket S3** `HolaMundoBucket` | Bucket nuevo. Se borra (con su contenido) al hacer `destroy`. |
| **BucketDeployment** `HolaMundoFile` | Sube automáticamente `hola-mundo.txt` con el contenido `hola mundo` al bucket. |

El nombre del bucket se muestra como output `bucketNameOutput` al terminar el deploy.

> `BucketDeployment` crea internamente una Lambda auxiliar y roles IAM; por eso la plantilla
> tiene más recursos de los que se ven en el código. Es normal.

### Diferencias respecto al tutorial

- **Runtime Node.js 22** en vez de 20 (Node 20 ya llegó a fin de soporte).
- **Cuenta/región:** el tutorial las escribe a mano en `bin/hello-cdk.ts`
  (`account: '123456789012'`). Aquí se toman de las credenciales activas mediante
  `CDK_DEFAULT_ACCOUNT` / `CDK_DEFAULT_REGION`, así no hay que tocar código.
- **Credenciales en `.env`:** el tutorial asume que ya configuraste el AWS CLI
  (`aws configure`). Aquí se pueden poner en un archivo `.env` (ver abajo).

## Requisitos

- Node.js 22 o superior (probado con v22.23).
- Una cuenta AWS con permisos para CloudFormation, S3, Lambda e IAM.
- (Opcional) AWS CLI, solo para comprobar las credenciales.

No hace falta instalar el CDK CLI globalmente: viene en `node_modules` y los scripts lo usan.

## Pasos para desplegar (cuando tengas las credenciales)

```bash
cd hello-cdk
npm install                 # solo la primera vez (o tras clonar el repo)

# 1. Credenciales: ÚNICO paso que falta
cp .env.example .env
#    → edita .env y rellena AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY y AWS_REGION

# 2. Preparar la cuenta para CDK (una sola vez por cuenta/región)
npm run bootstrap

# 3. Ver la plantilla de CloudFormation generada (no despliega nada)
npm run synth

# 4. Desplegar (pedirá confirmación por los permisos IAM)
npm run deploy
```

Los scripts `npm run ...` cargan el `.env` automáticamente
(`node --env-file-if-exists=.env`). Si prefieres el método del tutorial (`aws configure`
o un perfil del AWS CLI), no crees el `.env` y usa `npx cdk deploy`.

**Importante:** `.env` está en `.gitignore`. Nunca subas tus claves al repositorio.

## Comprobar que funcionó

```bash
# La Lambda (usa la URL del output myFunctionUrlOutput)
curl https://<id>.lambda-url.<region>.on.aws/
# → "Hello World!"

# El archivo en S3 (usa el nombre del output bucketNameOutput)
aws s3 cp s3://<nombre-del-bucket>/hola-mundo.txt -
# → hola mundo
```

También puedes verlo desde la consola de AWS: CloudFormation → `HelloCdkStack`, S3 y Lambda.

## Borrar todo

```bash
npm run destroy
```

Elimina el stack completo, incluido el bucket y su archivo. El bootstrap (stack `CDKToolkit`)
no se borra; se puede eliminar a mano desde CloudFormation si ya no usarás CDK.

## Comandos útiles (sin credenciales)

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila/verifica el TypeScript |
| `npm test` | Ejecuta los tests de la plantilla |
| `npm run synth` | Genera la plantilla CloudFormation en `cdk.out/` |
| `npm run diff` | Compara con lo desplegado (necesita credenciales) |
