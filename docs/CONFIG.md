* NODE_ENV=
* PORT=<refer-README.MD>
* SERVICE_NAME=<refer-README.MD>
* SERVICE_HOST=
* SERVICE_HEALTH_URL= 

* MONGODB_URI=

* RABBITMQ_URL="amqp://rabbitmq:5672"
* EXCHANGE_NAME="leave.exchange"
* QUEUE_NAME="notification.queue"

* LOG_LEVEL=info
* LOG_FILE_PATH=logs/app.log

* DISCOVERY_SERVICE_HOST=consul
* DISCOVERY_SERVICE_PORT=8500
* HEALTH_CHECK_INTERVAL='100s'

* JWT_SECRET=<should-be-same-on-all-services>
* INTERNAL_SECRET=<should-be-same-on-all-services>