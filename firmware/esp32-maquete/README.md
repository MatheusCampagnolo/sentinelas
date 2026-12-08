# Scale-model ESP32 firmware

`esp32-maquete.ino` runs on the second ESP32 in the physical scale model. The group reports that the assembled model was tested successfully: when `lixeira_01` becomes critical, the LEDs animate the route. The sketch polls the public `GET /dispositivos` endpoint every five seconds, finds the configured `ID_DESTINO` (`lixeira_01`), and animates the two LEDs on GPIO 18 and 19, alternating every 500 ms. A valid response with a non-critical status or a missing target turns the LEDs off.

## Configure and upload

1. Install the Espressif ESP32 board package and the **ArduinoJson 7** library by Benoit Blanchon in Arduino IDE.
2. Copy `config.example.h` to `config.local.h` in this folder and enter the scale model's Wi-Fi credentials. The local file is ignored by Git. This sketch does not use the sensor ingestion API key.
3. Confirm the target in `ID_DESTINO` matches the sensor's DynamoDB ID and the record returned by `GET /dispositivos`.
4. Connect the route LEDs to GPIO 18 and GPIO 19, each with a suitable series resistor and a shared GND. The order in `PINOS_ROTA` is the physical route order.
5. Select the ESP32 board and port, upload, then open Serial Monitor at 115200 baud.

The route is a fixed physical LED sequence. The sketch does not receive a route from the dashboard or calculate a road route. It currently uses `setInsecure()` for the classroom prototype, so the HTTPS server certificate is not verified.

If a GET or JSON parse fails, the code keeps the last successfully read state. It also does not check `ultima_leitura` freshness. During an outage after a critical response, the LEDs may keep animating until a later valid response arrives or the board is restarted. This limitation is documented for the classroom demo and should be addressed before any real-world deployment. Wi-Fi credentials are read from the ignored local `config.local.h`; do not commit real credentials.
