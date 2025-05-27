#! /bin/bash -e

# dev.admin.oriane.xyz
aws amplify create-domain-association \
    --app-id d3f85qs9f0ka8a \
    --domain-name dev.admin.oriane.xyz \
    --sub-domain-settings '[{"prefix":"", "branchName":"dev"}]'
{
    "domainAssociation": {
        "domainAssociationArn": "arn:aws:amplify:us-east-1:509399609859:apps/d3f85qs9f0ka8a/domains/dev.admin.oriane.xyz",
        "domainName": "dev.admin.oriane.xyz",
        "enableAutoSubDomain": false,
        "domainStatus": "CREATING",
        "subDomains": [
            {
                "subDomainSetting": {
                    "prefix": "",
                    "branchName": "dev"
                },
                "verified": false,
                "dnsRecord": "* CNAME <pending>"
            }
        ],
        "certificate": {
            "type": "AMPLIFY_MANAGED"
        }
    }
}