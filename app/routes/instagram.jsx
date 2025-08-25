import { useState, useEffect } from "react";
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  Text,
  TextField,
  Button,
  Badge,
  Banner,
  Thumbnail,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  await authenticate.admin(request);
  return json({});
}

export default function InstagramAccounts() {
  const [baseUrl, setBaseUrl] = useState("http://localhost:4000/api");
  const [apiKey, setApiKey] = useState("dev_local_api_key_1234567890abcdef");
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [media, setMedia] = useState([]);
  const [output, setOutput] = useState("Aucune requête");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchJson(path, opts = {}) {
    setLoading(true);
    setError("");
    try {
      const url = `${baseUrl.replace(/\/$/, "")}${path}`;
      const res = await fetch(url, {
        ...opts,
        headers: {
          "x-api-key": apiKey,
          ...(opts.headers || {}),
        },
      });
      const text = await res.text();
      try {
        setLoading(false);
        return JSON.parse(text);
      } catch {
        setLoading(false);
        return text;
      }
    } catch (e) {
      setLoading(false);
      setError(e.message);
      return null;
    }
  }

  const listAccounts = async () => {
    setOutput("Chargement...");
    const data = await fetchJson("/accounts");
    setAccounts(Array.isArray(data) ? data : []);
    setOutput(data);
  };

  const getStatus = async () => {
    if (!selectedAccount) return;
    setOutput("Chargement...");
    const data = await fetchJson(
      `/accounts/${encodeURIComponent(selectedAccount)}/status`,
    );
    setOutput(data);
  };

  const listMedia = async () => {
    if (!selectedAccount) return;
    setOutput("Chargement...");
    const data = await fetchJson(
      `/media/${encodeURIComponent(selectedAccount)}`,
    );
    setMedia(Array.isArray(data?.items) ? data.items : []);
    setOutput(data);
  };

  const syncAccount = async () => {
    if (!selectedAccount) return;
    setOutput("Chargement...");
    const data = await fetchJson(
      `/accounts/${encodeURIComponent(selectedAccount)}/sync`,
      { method: "POST" },
    );
    setOutput(data);
  };

  const startAuth = async () => {
    setOutput("Démarrage OAuth...");
    const data = await fetchJson("/auth/facebook/start");
    if (data?.url) {
      window.open(data.url, "_blank");
    }
    setOutput(data);
  };

  useEffect(() => {
    listAccounts();
  }, []);

  return (
    <Page>
      <TitleBar title="Instagram — Comptes liés" />
      {error && <Banner status="critical">{error}</Banner>}
      <BlockStack gap="400">
        <Card>
          <BlockStack gap="200">
            <Text variant="headingMd" as="h2">
              Configuration API
            </Text>
            <InlineStack gap="200">
              <TextField
                label="API Base URL"
                value={baseUrl}
                onChange={setBaseUrl}
                autoComplete="off"
              />
              <TextField
                label="x-api-key"
                value={apiKey}
                onChange={setApiKey}
                autoComplete="off"
              />
            </InlineStack>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="200">
            <Text variant="headingMd" as="h2">
              Comptes Instagram
            </Text>
            <InlineStack gap="200">
              <Button primary onClick={listAccounts}>
                Lister comptes
              </Button>
              <Button onClick={getStatus} disabled={!selectedAccount}>
                Get status
              </Button>
              <Button onClick={listMedia} disabled={!selectedAccount}>
                List media
              </Button>
              <Button
                onClick={syncAccount}
                disabled={!selectedAccount}
                tone="critical"
              >
                Force sync
              </Button>
              <Button onClick={startAuth}>Start Facebook OAuth</Button>
            </InlineStack>
            <InlineStack gap="200">
              <select
                style={{ minWidth: 220, padding: 8, fontSize: 14 }}
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                aria-label="Sélectionner un compte Instagram"
              >
                <option value="">Sélectionner un compte</option>
                {accounts.map((a) => (
                  <option key={a.igUserId} value={a.igUserId}>
                    {a.username || a.igUserId} — {a.mediaCount ?? 0} médias
                  </option>
                ))}
              </select>
              {selectedAccount && <Badge tone="info">Compte sélectionné</Badge>}
            </InlineStack>
          </BlockStack>
        </Card>

        <Card>
          <Text variant="headingMd" as="h2">
            Réponse API
          </Text>
          <pre
            style={{
              background: "#f6f8fa",
              padding: 12,
              borderRadius: 6,
              overflow: "auto",
            }}
          >
            {typeof output === "string"
              ? output
              : JSON.stringify(output, null, 2)}
          </pre>
        </Card>

        <Card>
          <Text variant="headingMd" as="h2">
            Galerie médias
          </Text>
          <BlockStack gap="200">
            <InlineStack gap="200">
              {media.length === 0 && <Text>Aucun média à afficher.</Text>}
              {media.map((m) => (
                <Card key={m.id || m.permalink}>
                  <BlockStack gap="100">
                    <Thumbnail
                      source={m.media_url}
                      alt={m.caption || "Instagram media"}
                      size="large"
                    />
                    <Text variant="bodyMd">
                      {m.caption?.slice(0, 120) || ""}
                    </Text>
                    <InlineStack gap="100">
                      <Button url={m.permalink} external plain>
                        Voir sur Instagram
                      </Button>
                      <Button url={m.media_url} external plain>
                        Ouvrir l'image
                      </Button>
                    </InlineStack>
                  </BlockStack>
                </Card>
              ))}
            </InlineStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}
