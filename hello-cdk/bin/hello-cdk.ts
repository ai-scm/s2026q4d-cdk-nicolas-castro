#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { HelloCdkStack } from '../lib/hello-cdk-stack';

const app = new cdk.App();
new HelloCdkStack(app, 'HelloCdkStack', {
  // La cuenta y la región se toman de las credenciales activas
  // (las del archivo .env si usas los scripts `npm run ...`).
  // El CDK CLI rellena CDK_DEFAULT_ACCOUNT / CDK_DEFAULT_REGION automáticamente.
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
