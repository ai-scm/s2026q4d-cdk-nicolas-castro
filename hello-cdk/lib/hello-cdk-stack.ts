import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';

export class HelloCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ---------------------------------------------------------------
    // Parte 1 (tutorial): función Lambda "Hello World"
    // ---------------------------------------------------------------
    const myFunction = new lambda.Function(this, 'HelloWorldFunction', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        exports.handler = async function(event) {
          return {
            statusCode: 200,
            body: JSON.stringify('Hello World!'),
          };
        };
      `),
    });

    // URL pública para invocar la Lambda con un simple curl
    const myFunctionUrl = myFunction.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
    });

    new cdk.CfnOutput(this, 'myFunctionUrlOutput', {
      value: myFunctionUrl.url,
    });

    // ---------------------------------------------------------------
    // Parte 2 (extra): bucket S3 con un archivo "hola mundo"
    // ---------------------------------------------------------------
    const bucket = new s3.Bucket(this, 'HolaMundoBucket', {
      // Al hacer `cdk destroy` se borra el bucket y su contenido
      // (pensado para pruebas, no para producción).
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Sube automáticamente el archivo hola-mundo.txt al bucket en cada deploy
    new s3deploy.BucketDeployment(this, 'HolaMundoFile', {
      destinationBucket: bucket,
      sources: [s3deploy.Source.data('hola-mundo.txt', 'hola mundo')],
    });

    new cdk.CfnOutput(this, 'bucketNameOutput', {
      value: bucket.bucketName,
    });
  }
}
