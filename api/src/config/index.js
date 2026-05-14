require('dotenv').config()

module.exports = {
  externalApiUrl: process.env.EXTERNAL_API_URL || 'https://echo-serv.tbxnet.com/v1/secret',
  apiKey: process.env.API_KEY || '',
  port: process.env.PORT || 3000
}
