# Use the official ECR Public image for Shelf LibreOffice on Lambda
FROM public.ecr.aws/shelf/lambda-libreoffice-base:7.4-python3.8-x86_64 AS libreoffice

FROM public.ecr.aws/lambda/python:3.8

# Install Tesseract
RUN amazon-linux-extras install epel -y && \
    yum install -y tesseract tesseract-langpack-eng && \
    yum clean all

# Copy LibreOffice files from the Shelf base image
# In that image, LibreOffice is already unpacked in /opt
COPY --from=libreoffice /opt/instdir /opt/instdir

# Copy app
WORKDIR ${LAMBDA_TASK_ROOT}
COPY requirements.txt .
RUN pip install pytesseract pillow --no-cache-dir
COPY lambda_function.py .

# Setting HOME is required for LibreOffice
ENV HOME=/tmp

CMD [ "lambda_function.lambda_handler" ]
