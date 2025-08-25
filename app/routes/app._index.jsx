import { json } from "@remix-run/node";
import {
  Page,
  Card,
  Text,
  Badge,
  Button,
  Tag,
  InlineStack,
  BlockStack,
  Banner,
} from "@shopify/polaris"; // <--- import direct
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { useEffect, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import appBridgePkg from "@shopify/app-bridge";
const { Redirect } = appBridgePkg;

export async function loader({ request }) {
  await authenticate.admin(request);
  return json({});
}

export default function Index() {
  const [instagramConnected, setInstagramConnected] = useState(false);
  const [disconnectSuccess, setDisconnectSuccess] = useState(false);
  const [media, setMedia] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [igUserId, setIgUserId] = useState("");
  const [isClient, setIsClient] = useState(false);
  const app = useAppBridge();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("instagram") === "connected") {
      setInstagramConnected(true);
    }
  }, []);

  useEffect(() => {
    if (instagramConnected) {
      // Récupère l'igUserId depuis l'URL
      const params = new URLSearchParams(window.location.search);
      const igUserIds = params.get("igUserIds");
      const igUserId = igUserIds ? igUserIds.split(",")[0] : null;
      if (igUserId) {
        setMediaLoading(true);
        fetch(`http://localhost:4000/api/media/${igUserId}?limit=20`, {
          method: "GET",
          headers: {
            "x-api-key": "dev_local_api_key_1234567890abcdef",
            Accept: "application/json",
          },
        })
          .then((res) => res.json())
          .then((data) => {
            setMedia(data.items || []);
            setMediaLoading(false);
          })
          .catch((err) => {
            setMediaError("Erreur lors de la récupération des médias.");
            setMediaLoading(false);
          });
      }
    } else {
      setMedia([]);
    }
  }, [instagramConnected]);

  useEffect(() => {
    // Ce code ne s'exécute que côté client
    setIsClient(true);
    setApiBaseUrl("https://varying-bell-proposed-trustee.trycloudflare.com"); 
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const igUserIds = params ? params.get("igUserIds") : null;
    setIgUserId(igUserIds ? igUserIds.split(",")[0] : "");
  }, []);

  return (
    <Page>
      <TitleBar title="Instagram" />
      <Card>
        <BlockStack gap="400">
          {instagramConnected && (
            <Badge tone="success">Vous avez connecté votre Instagram</Badge>
          )}
          <InlineStack align="space-between" blockAlign="center">
            <InlineStack gap="200" blockAlign="center">
              <Text as="h2" variant="headingMd">
                Connexion au compte Instagram
              </Text>
              <Badge tone="attention">Requis</Badge>
            </InlineStack>
            <Button plain url="#">
              En savoir plus
            </Button>
          </InlineStack>

          <Text as="p" variant="bodyMd">
            {instagramConnected
              ? "Votre compte Instagram Business est connecté. Vos photos et vidéos seront importées, et les publications taguées pourront être affichées comme avis sur votre boutique."
              : "Connectez votre compte Instagram Business pour importer vos photos et vidéos, et transformer les publications taguées en avis affichables sur votre boutique."}
          </Text>

          <InlineStack align="space-between" blockAlign="center">
            <InlineStack gap="200">
              <Tag>Photos</Tag>
              <Tag>Vidéos</Tag>
              <Tag>Stories</Tag>
              <Tag>Mentions & Tags</Tag>
            </InlineStack>
            {disconnectSuccess && (
              <Banner status="success" title="Déconnexion réussie">
                Vous avez déconnecté votre compte Instagram.
              </Banner>
            )}
            {instagramConnected ? (
              <Button
                destructive
                size="large"
                onClick={async () => {
                  const params = new URLSearchParams(window.location.search);
                  const igUserIds = params.get("igUserIds");
                  const igUserId = igUserIds ? igUserIds.split(",")[0] : null;
                  if (!igUserId) {
                    alert(
                      "Impossible de trouver l'ID Instagram à déconnecter.",
                    );
                    return;
                  }
                  const res = await fetch(
                    `http://localhost:4000/api/accounts/${igUserId}`,
                    {
                      method: "DELETE",
                      headers: {
                        "x-api-key": "dev_local_api_key_1234567890abcdef",
                        Accept: "application/json",
                      },
                    },
                  );
                  if (res.ok) {
                    setInstagramConnected(false);
                    setDisconnectSuccess(true);
                    setTimeout(() => {
                      const redirect = Redirect.create(app);
                      redirect.dispatch(
                        Redirect.Action.ADMIN_PATH,
                        "/apps/linkit-4/app",
                      );
                    }, 1500);
                  } else {
                    const data = await res.json();
                    alert(data.error || "Erreur lors de la déconnexion.");
                  }
                }}
              >
                Se déconnecter d'Instagram
              </Button>
            ) : (
              <Button
                primary
                size="large"
                onClick={async () => {
                  const shopifyAdminAppUrl =
                    "https://admin.shopify.com/store/ooauth-test/apps/linkit-4/app";
                  const res = await fetch(
                    `http://localhost:4000/api/auth/facebook/start?return_to=${encodeURIComponent(
                      shopifyAdminAppUrl,
                    )}`,
                    {
                      method: "GET",
                      headers: {
                        "x-api-key": "dev_local_api_key_1234567890abcdef",
                      },
                    },
                  );
                  const data = await res.json();
                  if (data.url) {
                    window.open(data.url, "_blank");
                  }
                }}
              >
                Se connecter à Instagram
              </Button>
            )}
          </InlineStack>
        </BlockStack>
      </Card>
      {instagramConnected && isClient && (
        <Card>
          <Text variant="headingMd" as="h2">
            Galerie Instagram
          </Text>
          {mediaLoading && <Text>Chargement des médias...</Text>}
          {mediaError && <Banner status="critical">{mediaError}</Banner>}
          <BlockStack gap="200">
            <InlineStack gap="200">
              {media.length === 0 && !mediaLoading && (
                <Text>Aucun média à afficher.</Text>
              )}
              {apiBaseUrl &&
                igUserId &&
                media.map((m) => {
                  console.log("media id:", m.id, "media:", m);
                  return (
                    <Card key={m.id || m.permalink}>
                      <BlockStack gap="100">
                        {(() => {
                          const imgUrl = `${apiBaseUrl}/api/media/${igUserId}/${m.igMediaId}/image`;
                          console.log("Image URL:", imgUrl);
                          return (
                            <img
                              src={imgUrl}
                              alt={m.caption || "Instagram media"}
                              style={{ width: 180, borderRadius: 6 }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="100%" height="100%" fill="%23f6f8fa"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-family="Arial" font-size="14">Image indisponible</text></svg>';
                              }}
                            />
                          );
                        })()}
                        <Text variant="bodyMd">
                          {m.caption?.slice(0, 120) || ""}
                        </Text>
                        <InlineStack gap="100">
                          <a
                            href={m.permalink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Voir sur Instagram
                          </a>
                          <a
                            href={m.media_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Ouvrir l'image
                          </a>
                        </InlineStack>
                      </BlockStack>
                    </Card>
                  );
                })}
            </InlineStack>
          </BlockStack>
        </Card>
      )}
    </Page>
  );
}
