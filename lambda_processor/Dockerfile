# Use the Shelf LibreOffice Layer image as a source for the binary
FROM shelf/libreoffice-lambda:6.4.0 AS libreoffice

FROM public.ecr.aws/lambda/python:3.8

# Install Tesseract and Brotli for unpacking LibreOffice
RUN amazon-linux-extras install epel -y && \
    yum install -y tesseract tesseract-langpack-eng brotli tar && \
    yum clean all

# Copy the LibreOffice archive from the layer image
COPY --from=libreoffice /opt/lo.tar.br /opt/lo.tar.br

# Decompress LibreOffice into /tmp (Lambda environment will handle this at runtime or we can do it in the image)
# However, to be persistent and fast, we'll prefix the binary lookup in the code to /tmp.
# We'll also unpack it during the build so it's ready in the container.
RUN brotli -d /opt/lo.tar.br && \
    mkdir -p /tmp/instdir && \
    tar -xf /opt/lo.tar -C /tmp && \
    rm /opt/lo.tar

COPY requirements.txt ${LAMBDA_TASK_ROOT}/
RUN pip install -r requirements.txt --no-cache-dir
COPY lambda_function.py ${LAMBDA_TASK_ROOT}/

CMD [ "lambda_function.lambda_handler" ]
