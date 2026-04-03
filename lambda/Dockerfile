# AWS Lambda Dockerfile for Heavy Jobs (LibreOffice + Tesseract)
FROM public.ecr.aws/lambda/python:3.11

# Install system dependencies
RUN yum update -y && \
    yum install -y \
    gcc \
    mesa-libGL \
    libXinerama \
    cups-libs \
    dbus-glib \
    libSM \
    libICE \
    libX11 \
    libXext \
    git \
    tar \
    gzip \
    tesseract \
    tesseract-langpack-eng \
    tesseract-langpack-deu \
    tesseract-langpack-fra

# Install LibreOffice Headless
# Note: In production, we'd use a pre-built static binary to save space, 
# but for robust compatibility, we pull the official RPMs or use a layer.
# Here we'll install it directly to ensure it works.
RUN yum install -y libreoffice-headless libreoffice-writer libreoffice-calc

# Copy requirements
COPY requirements.txt .
RUN pip install -r requirements.txt --target "${LAMBDA_TASK_ROOT}"

# Copy handler
COPY lambda_function.py "${LAMBDA_TASK_ROOT}"

# Set handler
CMD [ "lambda_function.handler" ]
