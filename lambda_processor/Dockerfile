# Use a robust community image for LibreOffice on Lambda
FROM vitorfhc/libreoffice-python3:3.8 AS libreoffice

FROM public.ecr.aws/lambda/python:3.8

# Install Tesseract
RUN amazon-linux-extras install epel -y && \
    yum install -y tesseract tesseract-langpack-eng && \
    yum clean all

# Copy LibreOffice from the community image
COPY --from=libreoffice /opt/libreoffice /opt/libreoffice

# Map the binary for search logic
RUN ln -s /opt/libreoffice/program/soffice /usr/bin/soffice

# Copy app
WORKDIR ${LAMBDA_TASK_ROOT}
COPY requirements.txt .
RUN pip install pytesseract pillow --no-cache-dir
COPY lambda_function.py .

ENV HOME=/tmp

CMD [ "lambda_function.lambda_handler" ]
