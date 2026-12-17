# Launch a VM

`POST https://biosphere.france-bioinformatique.fr/api/launch`

## Request body

| Field         | Required | Alias       | Meaning                                                               |
| ------------- | -------- | ----------- | --------------------------------------------------------------------- |
| `name`        | yes      | `vm_name`   | Le nom que vous voulez donner à la VM                                 |
| `site`        | yes      |             | `ifb-core-cloudbis`                                                   |
| `app`         | yes      | `vm_type`   | `ubuntu-24.04`                                                        |
| `flavor`      | no       |             | Le gabarit. La liste des gabarits `ifb-core-cloudbis` est en-dessous. |
| `extra_vars`  | no       | `extraVars` | Mettez toujours `{"APP_ENABLE_DOCKER": "true"}` ce sera plus simple.  |
| `scripts`     | no       |             | Format: `{ "name", "content" }`                                       |
| `script_urls` | no       |             | `http://` ou `https://`                                               |
| `databases`   | no       |             | `http://` ou `https://` URLs téléchargées dans `/ifb/databases`       |

## Exemple

`launch.json`:

```json
{
  "name": "crocodeel-test",
  "site": "ifb-core-cloudbis",
  "app": "ubuntu-24.04",
  "flavor": "ifb.m4.large",
  "extra_vars": {"APP_ENABLE_DOCKER": "true"},
  "scripts": [
    {
      "name": "exemple1.sh",
      "content": "#!/bin/bash\necho hello from exemple1\n"
    }
  ],
  "databases": ["https://example.com/databases/sample.fasta"]
}
```

## Launch from another site

`POST {URL_PREFIX}/api/launch` creates a VM immediately. A page on another site must not call it. That page posts the same JSON as a browser form. The orchestrator stores the document, sends that browser through Keycloak, and launches only after the session exists. There is no bearer token and no shared secret.

The form field is `payload`. Its value is the launch JSON. The orchestrator sets an HttpOnly `SameSite=Lax` cookie named `orchestrator_launch_intent` and answers `303` to `{URL_PREFIX}/launch/continue`. That request does not create a `VMStack`.

`LAUNCH_INTENT_ORIGINS` is a comma-separated list of allowed `Origin` values (scheme and host, no path). An empty list turns the endpoint off. A missing or other origin gets `403` and nothing is stored.

```html
<form method="post" action="https://orchestrator.example/kube/api/launch-intent">
  <input type="hidden" name="payload" value="{"name":"crocodeel-test","site":"ifb-core","app":"debian-12"}">
  <button type="submit">Launch my VM</button>
</form>
```

Escape the JSON for HTML. The form body, including the field encoding, must be at most 64KB. The `Origin` of the page that owns the form must be listed in `LAUNCH_INTENT_ORIGINS`, for example `https://platform-a.example`.

`GET {URL_PREFIX}/launch/continue` reads the cookie:

- No session: `302` to `{URL_PREFIX}/oidc/authenticate/?next={URL_PREFIX}/launch/continue`. Keycloak sends the browser back to the same URL. The intent cookie is sent on that return.
- Session present, but the user is not validated or has no VM access: the intent stays unused, and the page explains the same `403` the API would return.
- Session accepted: the intent is consumed once, the session user owns the VM, and the browser is sent with `303` to `{URL_PREFIX}/my-appliances/vm/<stack_id>`. A second visit does not create another VM.

The stored document expires after 15 minutes. `username` in the JSON is ignored. `databases` is part of the same document, so the form can include it.

## Gabarits du site `ifb-core-cloudbis`

| Nom                  | VCPUS | RAM      | Total Disque | Disque Racine | Disque Éphémère | Publique | Type     |
| -------------------- | ----- | -------- | ------------ | ------------- | --------------- | -------- | -------- |
| `ifb.tr.small`       | 1     | 1 Go     | 25 Go        | 25 Go         | 0 Go            | Oui      | Standard |
| `ifb.tr.medium`      | 2     | 2.01 Go  | 50 Go        | 50 Go         | 0 Go            | Oui      | Standard |
| `ifb.m4.small`       | 1     | 4 Go     | 25 Go        | 25 Go         | 0 Go            | Oui      | Standard |
| `ifb.tr.large`       | 4     | 4 Go     | 100 Go       | 100 Go        | 0 Go            | Oui      | Standard |
| `ifb.tr.xlarge`      | 8     | 8 Go     | 200 Go       | 200 Go        | 0 Go            | Oui      | Standard |
| `ifb.m4.large`       | 2     | 8 Go     | 50 Go        | 50 Go         | 0 Go            | Oui      | Standard |
| `ifb.m4.xlarge`      | 4     | 16 Go    | 100 Go       | 100 Go        | 0 Go            | Oui      | Standard |
| `ifb.tr.2xlarge`     | 16    | 16 Go    | 200 Go       | 200 Go        | 0 Go            | Oui      | Standard |
| `ifb.m4.2xlarge`     | 8     | 32 Go    | 200 Go       | 200 Go        | 0 Go            | Oui      | Standard |
| `ifb.m4.4xlarge`     | 16    | 64 Go    | 400 Go       | 400 Go        | 0 Go            | Oui      | Standard |
| `ifb.x1e.xlarge`     | 4     | 96 Go    | 300 Go       | 300 Go        | 0 Go            | Oui      | BigMem   |
| `ifb.m4.6xlarge`     | 24    | 96 Go    | 600 Go       | 600 Go        | 0 Go            | Oui      | Standard |
| `ifb.m4.8xlarge`     | 32    | 128 Go   | 800 Go       | 800 Go        | 0 Go            | Oui      | Standard |
| `ifb.m4.12xlarge`    | 48    | 192 Go   | 1.17 To      | 1.17 To       | 0 Go            | Oui      | Standard |
| `ifb.x1e.2xlarge`    | 8     | 192 Go   | 300 Go       | 300 Go        | 0 Go            | Oui      | BigMem   |
| `ifb.m4.14xlarge`    | 56    | 240 Go   | 1.37 To      | 1.37 To       | 0 Go            | Oui      | Standard |
| `ifb.x1e.4xlarge`    | 16    | 384 Go   | 600 Go       | 600 Go        | 0 Go            | Oui      | BigMem   |
| `ifb.x1e.8xlarge`    | 32    | 768 Go   | 600 Go       | 600 Go        | 0 Go            | Oui      | BigMem   |
| `ifb.x1e.12xlarge`   | 48    | 1.152 To | 50 Go        | 50 Go         | 0 Go            | Oui      | BigMem   |
| `ifb.x1e.16xlarge`   | 62    | 1.488 To | 1.46 To      | 1.46 To       | 0 Go            | Oui      | BigMem   |
| `ifb.x1e.32xlarge`   | 124   | 2.976 To | 2.93 To      | 2.93 To       | 0 Go            | Oui      | BigMem   |

