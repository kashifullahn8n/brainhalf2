# Use the Shelf LibreOffice base as a source for the binaries.
# Runtime doesn't matter for the source stage as we just copy /opt/instdir
FROM public.ecr.aws/shelf/lambda-libreoffice-base:7.6-x86_64 AS libreoffice

FROM public.ecr.aws/lambda/python:3.8

# Install Tesseract
RUN amazon-linux-extras install epel -y && \
    yum install -y tesseract tesseract-langpack-eng && \
    yum clean all

# Copy LibreOffice from the Shelf base image
COPY --from=libreoffice /opt/instdir /opt/instdir

# Copy app
WORKDIR ${LAMBDA_TASK_ROOT}
COPY requirements.txt .
RUN pip install pytesseract pillow --no-cache-dir
COPY lambda_function.py .

ENV HOME=/tmp

CMD [ "lambda_function.lambda_handler" ]
