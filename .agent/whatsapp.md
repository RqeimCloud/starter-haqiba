# WhatsApp

If the app needs to send WhatsApp messages, use **gowa** as an internal service. It must never be
published: no `ports`, only `expose`, so only this app reaches it at `http://gowa:3000`.

```yaml
gowa:
  image: aldinokemal2104/go-whatsapp-web-multidevice:v9.9.0
  expose:
    - '3000'
  environment:
    APP_PORT: '3000'
    APP_BASIC_AUTH: app:${SERVICE_PASSWORD_GOWA}
  volumes:
    - gowa:/app/storages # the WhatsApp session; losing it means pairing again
# and under `volumes:` at the bottom: gowa:
```

In `app`'s environment add `GOWA_URL: http://gowa:3000` and
`GOWA_BASIC_AUTH: app:${SERVICE_PASSWORD_GOWA}`, then set the project variable `GOWA_DEVICE_ID`.

- Send with `sendWhatsApp(phone, message)` from `app/services/whatsapp.ts`. `phone` is digits
  with the country code (`9665XXXXXXXX`). It throws when gowa refuses; store each attempt (to,
  status, error) before sending if delivery matters, so a failure is a row you can read.
- `GOWA_DEVICE_ID` is the device's `id` from `GET /devices`, **not** a phone number.
  `404 DEVICE_NOT_FOUND` or `400 DEVICE_ID_REQUIRED` mean configuration, never a bad recipient.
- To pair the phone once, add a temporary **private** address in Rqeim pointing at
  `gowa:3000`, scan the QR, then remove the address.
- Test with the owner's own number, never a customer's.
