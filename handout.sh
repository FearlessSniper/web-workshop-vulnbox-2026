#!/bin/bash
# ZIPs source files to a single zip file
rm vulnbox.zip
zip -r vulnbox.zip \
    public/ \
    src/ \
    Dockerfile \
    package.json \
    package-lock.json \
    tsconfig.json \

