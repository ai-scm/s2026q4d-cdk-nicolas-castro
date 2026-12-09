import * as cdk from 'aws-cdk-lib/core';
import { Template } from 'aws-cdk-lib/assertions';
import * as HelloCdk from '../lib/hello-cdk-stack';

const app = new cdk.App();
const stack = new HelloCdk.HelloCdkStack(app, 'MyTestStack');
const template = Template.fromStack(stack);

test('Crea la Lambda con URL pública', () => {
  template.hasResourceProperties('AWS::Lambda::Function', {
    Handler: 'index.handler',
  });
  template.hasResourceProperties('AWS::Lambda::Url', { AuthType: 'NONE' });
});

test('Crea el bucket S3 y despliega hola-mundo.txt', () => {
  template.resourceCountIs('AWS::S3::Bucket', 1);
  template.resourceCountIs('Custom::CDKBucketDeployment', 1);
});
