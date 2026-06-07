import { useEffect, useMemo, useState } from "react";
import {
  fetchConversationMessages,
  fetchConversationThreads,
  fetchMessageContacts,
  markConversationRead as markConversationReadRequest,
  openDirectConversation,
  sendConversationMessage,
} from "./portalMessaging";
import { createPortalSocket } from "./socket";

const STORAGE_PREFIX = "upm-student-community";
const COMMUNITY_STORAGE_KEY = `${STORAGE_PREFIX}:shared`;

const REMOVED_RIDES = [
  {
    from: "safi",
    to: "marrakech",
    date: "2026-05-12",
    time: "12:00",
    contact: "0625241158",
    price: "500",
    description: "ASZZEDCRF",
    seats: 5,
  },
];

const createBaseData = () => ({
  rides: [
    {
      id: "ride-1",
      from: "Casablanca",
      to: "Rabat",
      date: "2026-05-16",
      time: "07:30",
      seats: 3,
      price: "80 MAD",
      description: "Trajet direct vers le campus, depart proche du tramway.",
      contact: "Youssef Ait Taleb",
      image: "",
      createdBy: "system",
    },
    {
      id: "ride-2",
      from: "Sale",
      to: "Rabat",
      date: "2026-05-18",
      time: "08:00",
      seats: 1,
      price: "35 MAD",
      description: "Depart matin, retour possible en fin de journee selon planning.",
      contact: "Salma Bennani",
      image: "",
      createdBy: "system",
    },
  ],
  announcements: [
    {
      id: "ann-1",
      category: "logement",
      city: "Marrakech",
      title: "Cherche colocation pres du campus",
      description: "Etudiante serieuse recherche une chambre ou une colocation calme a moins de 15 minutes du campus.",
      price: "1 700 MAD",
      likes: ["system-like-1"],
      comments: [],
      image: "",
      createdBy: "system",
    },
    {
      id: "ann-2",
      category: "oeuvre",
      city: "Rabat",
      title: "Tableau de moucharabieh fait main",
      description: "Piece artisanale realisee en atelier, finition bois naturel, ideale pour decoration interieure.",
      price: "2 600 MAD",
      likes: [],
      comments: [],
      image: "",
      createdBy: "system",
    },
  ],
  lostFound: [
    {
      id: "lost-1",
      status: "Trouve",
      title: "Telephone Samsung retrouve",
      description: "Telephone retrouve dans l'atelier de dessin, coque noire mate et ecran legerement fissure.",
      location: "Atelier de dessin - Batiment B",
      comments: [],
      createdBy: "system",
    },
    {
      id: "lost-2",
      status: "Perdu",
      title: "Mallette a outils de zellige",
      description: "Mallette grise avec pinces et reglets, etiquetee au nom de l'etudiant en premiere annee.",
      location: "Cour centrale",
      comments: [],
      createdBy: "system",
    },
  ],
  polls: [
    {
      id: "poll-1",
      title: "Choix du format de workshop",
      description: "Quel format preferez-vous pour la prochaine session campus ?",
      options: [
        { id: "opt-1", label: "Atelier pratique", votes: ["system-vote"] },
        { id: "opt-2", label: "Conference courte", votes: [] },
      ],
      expiresAt: "2026-06-10",
      createdBy: "system",
    },
  ],
  jobs: [
    {
      id: "job-1",
      title: "Professeur d'arts plastiques - mi-temps",
      company: "Atelier Creatif Horizon",
      description: "Encadrement d'ateliers pratiques, accompagnement des apprenants et participation a la preparation des expositions.",
      location: "Casablanca",
      salary: "5 800 MAD / mois",
      type: "Emploi",
      likes: [],
      comments: [],
      applications: [],
      createdBy: "system",
    },
    {
      id: "job-2",
      title: "Assistant(e) formateur zellige",
      company: "Centre des Arts Decoratifs",
      description: "Appui a l'animation des demonstrations techniques et preparation des supports materiels pour les sessions de formation.",
      location: "Fes",
      salary: "4 900 MAD / mois",
      type: "Emploi",
      likes: [],
      comments: [],
      applications: [],
      createdBy: "system",
    },
  ],
  contents: [
    {
      id: "news-rentree-academique-2024-2025",
      slug: "rentree-academique-2024-2025",
      kind: "actualites",
      category: "INSTITUTIONNEL",
      title: "Rentree academique 2024-2025",
      author: "Administration AAT",
      dateLabel: "il y a 2 sem",
      cover:
        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80",
      description:
        "L'administration de l'AAT souhaite la bienvenue a l'ensemble des etudiants pour la rentree academique 2024-2025. Cette nouvelle annee sera marquee par un accueil renforce des nouveaux inscrits, un accompagnement pedagogique continu et plusieurs actions en faveur de la vie de campus.",
      likes: [],
      comments: [],
      shares: 24,
      createdBy: "system",
      createdAt: "2026-05-20T09:00:00.000Z",
    },
    {
      id: "news-ahmed-alami-club-ui-ux",
      slug: "club-ui-ux-upm-connect",
      kind: "actualites",
      category: "COMMUNAUTE",
      title: "Lancement du club UI/UX sur UPM Connect",
      author: "Ahmed Alami",
      dateLabel: "A l'instant",
      cover:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80",
      description:
        "Ahmed Alami propose un nouveau club dedie au design d'interfaces, au prototypage et a l'amelioration de l'experience utilisateur pour les projets etudiants du campus.",
      likes: [],
      comments: [],
      shares: 3,
      createdBy: "dev-student",
      createdAt: "2026-06-04T08:00:00.000Z",
    },
    {
      id: "news-ahmed-alami-workshop-collaboration",
      slug: "workshop-collaboration-campus-ahmed-alami",
      kind: "actualites",
      category: "ETUDIANT",
      title: "Workshop collaboration et projets etudiants",
      author: "Ahmed Alami",
      dateLabel: "il y a 1 h",
      cover:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
      description:
        "Ahmed Alami invite les etudiants interesses par les projets collaboratifs a participer a un workshop centre sur l'organisation des equipes, les idees de produits et le partage des competences.",
      likes: [],
      comments: [],
      shares: 1,
      createdBy: "dev-student",
      createdAt: "2026-06-04T07:00:00.000Z",
    },
  ],
  conversations: [
    {
      id: "conv-1",
      name: "Leila Benyahia",
      type: "direct",
      favoriteBy: [],
      unreadBy: ["dev-student"],
      members: ["dev-student", "contact-leila-benyahia"],
      messages: [
        {
          id: "msg-1",
          senderId: "contact-leila-benyahia",
          senderName: "Leila Benyahia",
          kind: "text",
          text: "On se retrouve avant l'atelier de demain ?",
          createdAt: "2026-05-07T09:18:00.000Z",
        },
      ],
    },
    {
      id: "conv-2",
      name: "Groupe Design Materiaux",
      type: "group",
      favoriteBy: [],
      unreadBy: [],
      members: ["dev-student", "member-1", "member-2"],
      messages: [
        {
          id: "msg-2",
          senderId: "member-1",
          senderName: "Imane El Fassi",
          kind: "text",
          text: "Le brief final a ete depose dans le dossier partage.",
          createdAt: "2026-05-06T17:05:00.000Z",
        },
      ],
    },
  ],
  directoryContacts: [
    { id: "dev-teacher", name: "Dev Enseignant", role: "Professeur", subject: "Pedagogie generale", email: "dev.teacher@upm.local" },
    { id: "teacher-design", name: "Pr. Nadia Benali", role: "Professeur", subject: "Design graphique", email: "nadia.benali@upm.local" },
    { id: "teacher-management", name: "Pr. Mehdi Alaoui", role: "Professeur", subject: "Management", email: "mehdi.alaoui@upm.local" },
    { id: "student-imane", name: "Imane El Fassi", role: "Etudiante", subject: "Design Materiaux", email: "imane.elfassi@upm.local" },
    { id: "student-youssef", name: "Youssef Ait Taleb", role: "Etudiant", subject: "Architecture", email: "youssef.aittaleb@upm.local" },
    { id: "student-salma", name: "Salma Bennani", role: "Etudiante", subject: "Management", email: "salma.bennani@upm.local" },
  ],
  notifications: [],
});

const FALLBACK_COMMUNITY_DATA = createBaseData();

function formatRelativeTime(value) {
  if (!value) return "A l'instant";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "A l'instant";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));

  if (diffMinutes < 1) return "A l'instant";
  if (diffMinutes < 60) return `il y a ${diffMinutes} min`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `il y a ${diffHours} h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `il y a ${diffDays} j`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `il y a ${diffWeeks} sem`;

  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

function normalizeCompareValue(value) {
  return String(value || "").trim().toLowerCase();
}

function isRemovedRide(ride) {
  return REMOVED_RIDES.some((candidate) =>
    normalizeCompareValue(ride?.from) === candidate.from &&
    normalizeCompareValue(ride?.to) === candidate.to &&
    normalizeCompareValue(ride?.date) === candidate.date &&
    normalizeCompareValue(ride?.time) === candidate.time &&
    normalizeCompareValue(ride?.contact) === candidate.contact &&
    normalizeCompareValue(ride?.description) === normalizeCompareValue(candidate.description) &&
    normalizeCompareValue(ride?.price).replace(/\s*mad$/i, "") === candidate.price &&
    Number(ride?.seats) === Number(candidate.seats)
  );
}

function sanitizeCommunityStore(store) {
  return {
    ...store,
    rides: Array.isArray(store?.rides) ? store.rides.filter((ride) => !isRemovedRide(ride)) : [],
  };
}

function getUserId(user) {
  return user?.id || user?.objectId || user?.username || "student";
}

function getUserName(user) {
  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  return `${firstName} ${lastName}`.trim() || user?.username || "Etudiant";
}

function readStore(key, fallbackKeys = []) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return sanitizeCommunityStore(JSON.parse(raw));
    for (const fallbackKey of fallbackKeys) {
      const fallbackRaw = localStorage.getItem(fallbackKey);
      if (fallbackRaw) return sanitizeCommunityStore(JSON.parse(fallbackRaw));
    }
    return sanitizeCommunityStore(createBaseData());
  } catch {
    return sanitizeCommunityStore(createBaseData());
  }
}

function writeStore(key, data) {
  localStorage.setItem(key, JSON.stringify(sanitizeCommunityStore(data)));
}

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createComment(user, text) {
  return {
    id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    authorId: getUserId(user),
    author: getUserName(user),
    text,
    createdAt: new Date().toISOString(),
  };
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function mergeConversationMessages(currentMessages, remoteMessages) {
  const normalizedRemoteMessages = ensureArray(remoteMessages);
  const remoteKeys = new Set(
    normalizedRemoteMessages.map((message) =>
      [message.senderId || "", message.kind || "text", message.text || "", message.image || ""].join("::")
    )
  );

  const pendingOptimisticMessages = ensureArray(currentMessages).filter((message) => {
    if (!message?.optimistic) return false;
    const key = [message.senderId || "", message.kind || "text", message.text || "", message.image || ""].join("::");
    return !remoteKeys.has(key);
  });

  return [...normalizedRemoteMessages, ...pendingOptimisticMessages].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );
}

function mergeRemoteConversationState(current, remoteSnapshot) {
  const remoteConversations = ensureArray(remoteSnapshot.conversations);
  const currentConversations = ensureArray(current.conversations);
  const remoteIds = new Set(remoteConversations.map((conversation) => conversation.id));
  const optimisticRemoteConversations = ensureArray(current.conversations).filter(
    (conversation) => conversation.remote && !remoteIds.has(conversation.id)
  );
  const mergedRemoteConversations = remoteConversations.map((conversation) => {
    const currentConversation = currentConversations.find((item) => item.id === conversation.id);
    if (!currentConversation) {
      return conversation;
    }

    return {
      ...currentConversation,
      ...conversation,
      messages: mergeConversationMessages(currentConversation.messages, conversation.messages),
    };
  });

  return {
    ...current,
    directoryContacts: remoteSnapshot.directoryContacts,
    conversations: [...mergedRemoteConversations, ...optimisticRemoteConversations],
  };
}

function createMessageNotification({ conversationId, conversationName, senderId, senderName, recipientId, text }) {
  return {
    id: `message-notification-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: `Nouveau message de ${senderName}`,
    message: text || `Nouveau message dans ${conversationName || "votre conversation"}.`,
    type: "message",
    conversationId,
    recipientId,
    actorId: senderId,
    actorName: senderName,
    createdAt: new Date().toISOString(),
    unreadBy: [recipientId],
  };
}

function normalizeRemoteMessage(message) {
  const kind = message?.type || "text";
  return {
    id: message?.id || `msg-${Date.now()}`,
    senderId: message?.authorId || "",
    senderName: message?.authorName || "Utilisateur",
    kind,
    text: kind === "image" ? "" : (message?.text || ""),
    image: kind === "image" ? (message?.text || "") : "",
    duration: kind === "audio" ? "00:08" : "",
    createdAt: message?.createdAt || new Date().toISOString(),
    readBy: ensureArray(message?.readBy),
  };
}

async function fetchRemoteMessagingSnapshot(token, userId, currentState = {}) {
  const [threadsResponse, messagesResponse, contactsResponse] = await Promise.all([
    fetchConversationThreads(token),
    fetchConversationMessages(token),
    fetchMessageContacts(token),
  ]);

  const currentRemoteConversations = ensureArray(currentState.conversations).filter((conversation) => conversation.remote);
  const currentDirectoryContacts = ensureArray(currentState.directoryContacts);

  const threads = threadsResponse?.notModified
    ? currentRemoteConversations.map((conversation) => ({
        id: conversation.id,
        title: conversation.name,
        type: conversation.type || "direct",
        participants: ensureArray(conversation.members).map((id) => ({ id })),
      }))
    : ensureArray(threadsResponse?.data);

  const messages = messagesResponse?.notModified
    ? currentRemoteConversations.flatMap((conversation) =>
        ensureArray(conversation.messages).map((message) => ({
          id: message.id,
          conversationId: conversation.id,
          authorId: message.senderId,
          authorName: message.senderName,
          text: message.kind === "image" ? (message.image || "") : (message.text || ""),
          type: message.kind || "text",
          createdAt: message.createdAt,
          readBy: ensureArray(message.readBy),
        }))
      )
    : ensureArray(messagesResponse?.data);

  const contacts = contactsResponse?.notModified
    ? currentDirectoryContacts
    : ensureArray(contactsResponse?.data);

  const messagesByConversation = ensureArray(messages).reduce((acc, message) => {
    const conversationId = message?.conversationId;
    if (!conversationId) return acc;
    if (!acc[conversationId]) acc[conversationId] = [];
    acc[conversationId].push(normalizeRemoteMessage(message));
    return acc;
  }, {});

  const conversations = ensureArray(threads).map((thread) => {
    const threadMessages = ensureArray(messagesByConversation[thread.id]).sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    const lastMessage = threadMessages[threadMessages.length - 1] || null;

    return {
      id: thread.id,
      name: thread.title || "Conversation",
      type: thread.type || "direct",
      remote: true,
      members: ensureArray(thread.participants).map((participant) => participant.id).filter(Boolean),
      favoriteBy: [],
      unreadBy: lastMessage && lastMessage.senderId !== userId && !ensureArray(lastMessage.readBy).includes(userId) ? [userId] : [],
      messages: threadMessages,
      description: "",
    };
  });

  const directoryContacts = ensureArray(contacts).map((contact) => ({
    id: contact.id,
    name: contact.name,
    role: contact.role,
    subject: contact.subject,
    email: contact.email,
    avatar: contact.avatar || null,
    remote: true,
  }));

  return { conversations, directoryContacts };
}

export function useStudentCommunity(user, token) {
  const userId = getUserId(user);
  const userName = getUserName(user);
  const storageKey = `${STORAGE_PREFIX}:${userId}`;
  const [store, setStore] = useState(() => readStore(COMMUNITY_STORAGE_KEY, [storageKey]));
  const [remoteMessagingEnabled, setRemoteMessagingEnabled] = useState(false);

  useEffect(() => {
    writeStore(COMMUNITY_STORAGE_KEY, store);
  }, [store]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== COMMUNITY_STORAGE_KEY || !event.newValue) return;
      try {
        setStore(JSON.parse(event.newValue));
      } catch {}
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncRemoteMessaging() {
      if (!token) return;
      try {
        const remoteSnapshot = await fetchRemoteMessagingSnapshot(
          token,
          userId,
          readStore(COMMUNITY_STORAGE_KEY, [storageKey])
        );
        if (cancelled) return;
        setRemoteMessagingEnabled(true);
        setStore((current) => {
          const next = mergeRemoteConversationState(current, remoteSnapshot);
          writeStore(COMMUNITY_STORAGE_KEY, next);
          return next;
        });
      } catch {
        setRemoteMessagingEnabled(false);
        // Keep local fallback data when remote messaging is unavailable.
      }
    }

    syncRemoteMessaging();

    return () => {
      cancelled = true;
    };
  }, [token, userId]);

  useEffect(() => {
    if (!token) return undefined;

    const socket = createPortalSocket(token);

    async function handleRefresh() {
      try {
        const remoteSnapshot = await fetchRemoteMessagingSnapshot(
          token,
          userId,
          readStore(COMMUNITY_STORAGE_KEY, [storageKey])
        );
        setRemoteMessagingEnabled(true);
        setStore((current) => {
          const next = mergeRemoteConversationState(current, remoteSnapshot);
          writeStore(COMMUNITY_STORAGE_KEY, next);
          return next;
        });
      } catch {
        setRemoteMessagingEnabled(false);
      }
    }

    socket.on("message:new", handleRefresh);
    socket.on("conversation:read", handleRefresh);

    return () => {
      socket.off("message:new", handleRefresh);
      socket.off("conversation:read", handleRefresh);
      socket.close();
    };
  }, [token, userId]);

  const actions = useMemo(() => {
    const updateStore = (updater) => {
      setStore((current) => {
        const next = typeof updater === "function" ? updater(current) : updater;
        writeStore(COMMUNITY_STORAGE_KEY, next);
        return next;
      });
    };

    const syncRemoteMessaging = async () => {
      if (!token) return;
      try {
        const remoteSnapshot = await fetchRemoteMessagingSnapshot(
          token,
          userId,
          readStore(COMMUNITY_STORAGE_KEY, [storageKey])
        );
        setRemoteMessagingEnabled(true);
        updateStore((current) => mergeRemoteConversationState(current, remoteSnapshot));
      } catch {
        setRemoteMessagingEnabled(false);
      }
    };

    const createInteractionNotification = (item, actionLabel) => ({
      id: `community-notification-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: "Nouvelle interaction sur votre publication",
      message: `${userName} a ${actionLabel} votre publication "${item.title}".`,
      type: "community",
      contentId: item.id,
      contentSlug: item.slug,
      contentKind: item.kind,
      recipientId: item.createdBy,
      actorId: userId,
      actorName: userName,
      createdAt: new Date().toISOString(),
      unreadBy: [item.createdBy],
    });

    const appendInteractionNotification = (current, item, actionLabel) => {
      if (!item?.createdBy || item.createdBy === userId) {
        return ensureArray(current.notifications);
      }
      return [createInteractionNotification(item, actionLabel), ...ensureArray(current.notifications)];
    };

    const ensureConversation = (name, opts = {}) => {
      let nextConversationId = null;
      updateStore((current) => {
        const memberSet = [userId, ...ensureArray(opts.members)].filter(Boolean).sort();
        const existing = ensureArray(current.conversations).find((item) => {
          if (opts.matchMembers) {
            const conversationMembers = ensureArray(item.members).filter(Boolean).sort();
            return item.type === (opts.type || "direct") && conversationMembers.length === memberSet.length && conversationMembers.every((member, index) => member === memberSet[index]);
          }
          return item.name.toLowerCase() === String(name).toLowerCase();
        });
        if (existing) {
          nextConversationId = existing.id;
          return current;
        }

        const newConversation = {
          id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          type: opts.type || "direct",
          favoriteBy: [],
          unreadBy: [],
          members: memberSet,
          messages: [],
        };
        nextConversationId = newConversation.id;
        return {
          ...current,
          conversations: [newConversation, ...ensureArray(current.conversations)],
        };
      });
      return nextConversationId;
    };

    return {
      createRide(payload) {
        if (!payload.from || !payload.to || !payload.date || !payload.time || !payload.seats || !payload.price || !payload.contact) {
          throw new Error("Veuillez renseigner tous les champs obligatoires du trajet.");
        }
        updateStore((current) => ({
          ...current,
          rides: [
            {
              id: `ride-${Date.now()}`,
              from: payload.from,
              to: payload.to,
              date: payload.date,
              time: payload.time,
              seats: Number(payload.seats),
              price: payload.price,
              description: payload.description || "",
              contact: payload.contact,
              createdByName: userName,
              image: payload.image || "",
              createdBy: userId,
            },
            ...ensureArray(current.rides),
          ],
        }));
      },
      deleteRide(id) {
        updateStore((current) => ({
          ...current,
          rides: ensureArray(current.rides).filter((item) => item.id !== id),
        }));
      },
      reserveRide(rideId) {
        let conversationId = null;
        updateStore((current) => {
          let selectedRide = null;
          const rides = ensureArray(current.rides).map((ride) => {
            if (ride.id !== rideId) return ride;
            if (ride.createdBy === userId) {
              throw new Error("Vous ne pouvez pas reserver votre propre trajet.");
            }
            if (Number(ride.seats) <= 0) {
              throw new Error("Aucune place disponible pour ce trajet.");
            }
            selectedRide = ride;
            return { ...ride, seats: Number(ride.seats) - 1 };
          });

          if (!selectedRide) {
            throw new Error("Trajet introuvable.");
          }

          const driverId = selectedRide.createdBy || "";
          const routeLabel = `${selectedRide.from} vers ${selectedRide.to}`;
          const conversationMembers = driverId ? [driverId] : [];
          const existingConversation = ensureArray(current.conversations).find((conversation) => {
            const members = ensureArray(conversation.members).filter(Boolean).sort();
            const expectedMembers = [userId, ...conversationMembers].filter(Boolean).sort();
            return conversation.type === "direct" && members.length === expectedMembers.length && members.every((member, index) => member === expectedMembers[index]);
          });

          conversationId = existingConversation?.id || `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

          const reservationMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            senderId: userId,
            senderName: userName,
            kind: "text",
            text: `Bonjour, je souhaite reserver une place pour le trajet ${routeLabel} le ${selectedRide.date} a ${selectedRide.time}.`,
            createdAt: new Date().toISOString(),
          };

          const conversations = existingConversation
            ? ensureArray(current.conversations).map((conversation) =>
                conversation.id === existingConversation.id
                  ? {
                      ...conversation,
                      name: conversation.name || routeLabel,
                      unreadBy: [...new Set([...(ensureArray(conversation.unreadBy).filter((entry) => entry !== userId)), driverId].filter(Boolean))],
                      messages: [...ensureArray(conversation.messages), reservationMessage],
                    }
                  : conversation
              )
            : [
                {
                  id: conversationId,
                  name: `Covoiturage ${routeLabel}`,
                  type: "direct",
                  favoriteBy: [],
                  unreadBy: driverId ? [driverId] : [],
                  members: [userId, ...conversationMembers].filter(Boolean),
                  messages: [reservationMessage],
                },
                ...ensureArray(current.conversations),
              ];

          return {
            ...current,
            rides,
            conversations,
          };
        });
        return conversationId;
      },
      contactPerson(name, contextLabel = "Nouvelle prise de contact") {
        const conversationId = ensureConversation(name);
        updateStore((current) => ({
          ...current,
          notifications: [
            ...ensureArray(current.notifications),
            ...ensureArray(
              ensureArray(current.conversations)
                .find((conversation) => conversation.id === conversationId)
                ?.members
            )
              .filter((entry) => entry && entry !== userId)
              .map((recipientId) =>
                createMessageNotification({
                  conversationId,
                  conversationName: ensureArray(current.conversations).find((conversation) => conversation.id === conversationId)?.name || "",
                  senderId: userId,
                  senderName: userName,
                  recipientId,
                  text: payload.kind === "audio" ? "Message vocal" : (payload.text || "Image"),
                })
              ),
          ],
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  unreadBy: conversation.unreadBy.filter((entry) => entry !== userId),
                  messages: conversation.messages.length
                    ? conversation.messages
                    : [
                        {
                          id: `msg-${Date.now()}`,
                          senderId: userId,
                          senderName: userName,
                          kind: "text",
                          text: `Bonjour, je vous contacte a propos de : ${contextLabel}.`,
                          createdAt: new Date().toISOString(),
                        },
                      ],
                }
              : conversation
          ),
        }));
        return conversationId;
      },
      async openDirectoryConversation(contact) {
        if (!contact?.id || !contact?.name) {
          throw new Error("Le contact est invalide.");
        }
        if (token && contact?.remote) {
          const thread = await openDirectConversation(token, contact.id);
          updateStore((current) => {
            const exists = ensureArray(current.conversations).some((item) => item.id === thread?.id);
            if (exists || !thread?.id) return current;
            return {
              ...current,
              conversations: [
                {
                  id: thread.id,
                  name: thread.title || contact.name,
                  type: thread.type || "direct",
                  remote: true,
                  members: ensureArray(thread.participants).map((participant) => participant.id).filter(Boolean),
                  favoriteBy: [],
                  unreadBy: [],
                  messages: [],
                  description: "",
                },
                ...ensureArray(current.conversations),
              ],
            };
          });
          await syncRemoteMessaging();
          return thread?.id || "";
        }
        const conversationId = ensureConversation(contact.name, { type: "direct", members: [contact.id], matchMembers: true });
        updateStore((current) => ({
          ...current,
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  name: contact.name,
                  unreadBy: ensureArray(conversation.unreadBy).filter((entry) => entry !== userId),
                  messages: ensureArray(conversation.messages).length
                    ? conversation.messages
                    : [
                        {
                          id: `msg-${Date.now()}`,
                          senderId: userId,
                          senderName: userName,
                          kind: "text",
                          text: `Bonjour ${contact.name}, j'ai besoin d'un echange a propos de ${contact.subject || "mon cours"}.`,
                          createdAt: new Date().toISOString(),
                        },
                      ],
                }
              : conversation
          ),
        }));
        return conversationId;
      },
      createConversation(name) {
        if (token) throw new Error("Selectionnez un contact existant depuis la base de donnees.");
        if (!name?.trim()) throw new Error("Le nom du contact est obligatoire.");
        return ensureConversation(name.trim());
      },
      createGroup(payload) {
        if (!payload.name?.trim()) throw new Error("Le nom du groupe est obligatoire.");
        const members = ensureArray(payload.members).filter(Boolean);
        const conversationId = ensureConversation(payload.name.trim(), { type: "group", members });
        updateStore((current) => ({
          ...current,
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  type: "group",
                  members: [userId, ...members],
                  description: payload.description || "",
                  image: payload.image || "",
                }
              : conversation
          ),
        }));
        return conversationId;
      },
      async sendMessage(conversationId, payload) {
        const hasText = Boolean(payload?.text?.trim());
        const hasImage = Boolean(payload?.image);
        if (!hasText && !hasImage && payload?.kind !== "audio") {
          throw new Error("Le message est vide.");
        }
        const isRemoteConversation = ensureArray(store.conversations).some((item) => item.id === conversationId && item.remote);
        if (token && isRemoteConversation) {
          const optimisticMessageId = `tmp-msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          updateStore((current) => ({
            ...current,
            conversations: ensureArray(current.conversations).map((conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    unreadBy: ensureArray(conversation.members).filter((entry) => entry && entry !== userId),
                    messages: [
                      ...ensureArray(conversation.messages),
                      {
                        id: optimisticMessageId,
                        senderId: userId,
                        senderName: userName,
                        kind: payload.kind || (hasImage ? "image" : "text"),
                        text: payload.kind === "audio" ? "Message vocal" : (payload.text || ""),
                        image: payload.image || "",
                        duration: payload.duration || "00:08",
                        createdAt: new Date().toISOString(),
                        optimistic: true,
                      },
                    ],
                  }
                : conversation
            ),
          }));
          const createdMessages = [];
          if (payload?.kind === "audio") {
            const createdMessage = await sendConversationMessage(token, {
              conversationId,
              contenu: payload.text || "Message vocal",
              type: "audio",
            });
            if (createdMessage) {
              createdMessages.push(normalizeRemoteMessage(createdMessage));
            }
          } else {
            if (hasImage) {
              const createdImageMessage = await sendConversationMessage(token, {
                conversationId,
                contenu: payload.image,
                type: "image",
              });
              if (createdImageMessage) {
                createdMessages.push(normalizeRemoteMessage(createdImageMessage));
              }
            }
            if (hasText) {
              const createdTextMessage = await sendConversationMessage(token, {
                conversationId,
                contenu: payload.text,
                type: "text",
              });
              if (createdTextMessage) {
                createdMessages.push(normalizeRemoteMessage(createdTextMessage));
              }
            }
          }
          updateStore((current) => ({
            ...current,
            conversations: ensureArray(current.conversations).map((conversation) => {
              if (conversation.id !== conversationId) {
                return conversation;
              }

              const remainingMessages = ensureArray(conversation.messages).filter(
                (message) => message.id !== optimisticMessageId
              );
              const mergedMessages = [...remainingMessages, ...createdMessages].sort(
                (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
              );

              return {
                ...conversation,
                unreadBy: ensureArray(conversation.members).filter((entry) => entry && entry !== userId),
                messages: mergedMessages,
              };
            }),
          }));
          syncRemoteMessaging();
          return;
        }
        updateStore((current) => ({
          ...current,
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  unreadBy: ensureArray(conversation.members).filter((entry) => entry && entry !== userId),
                  messages: [
                    ...conversation.messages,
                    {
                      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      senderId: userId,
                      senderName: userName,
                      kind: payload.kind || (hasImage ? "image" : "text"),
                      text: payload.kind === "audio" ? "Message vocal" : (payload.text || ""),
                      image: payload.image || "",
                      duration: payload.duration || "00:08",
                      createdAt: new Date().toISOString(),
                    },
                  ],
                }
              : conversation
          ),
        }));
      },
      toggleFavorite(conversationId) {
        updateStore((current) => ({
          ...current,
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  favoriteBy: conversation.favoriteBy.includes(userId)
                    ? conversation.favoriteBy.filter((entry) => entry !== userId)
                    : [...conversation.favoriteBy, userId],
                }
              : conversation
          ),
        }));
      },
      async markConversationRead(conversationId) {
        const isRemoteConversation = ensureArray(store.conversations).some((item) => item.id === conversationId && item.remote);
        if (token && isRemoteConversation) {
          await markConversationReadRequest(token, conversationId);
        }
        updateStore((current) => ({
          ...current,
          conversations: ensureArray(current.conversations).map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, unreadBy: conversation.unreadBy.filter((entry) => entry !== userId) }
              : conversation
          ),
        }));
      },
      createAnnouncement(payload) {
        if (!payload.title || !payload.description || !payload.city || !payload.category) {
          throw new Error("Veuillez renseigner les informations principales de l'annonce.");
        }
        updateStore((current) => ({
          ...current,
          announcements: [
            {
              id: `ann-${Date.now()}`,
              title: payload.title,
              description: payload.description,
              city: payload.city,
              category: payload.category,
              price: payload.price || "0 MAD",
              image: payload.image || "",
              likes: [],
              comments: [],
              createdBy: userId,
            },
            ...ensureArray(current.announcements),
          ],
        }));
      },
      updateAnnouncement(id, payload) {
        updateStore((current) => ({
          ...current,
          announcements: ensureArray(current.announcements).map((item) => (item.id === id ? { ...item, ...payload } : item)),
        }));
      },
      deleteAnnouncement(id) {
        updateStore((current) => ({
          ...current,
          announcements: ensureArray(current.announcements).filter((item) => item.id !== id || item.createdBy !== userId),
        }));
      },
      toggleAnnouncementLike(id) {
        updateStore((current) => ({
          ...current,
          announcements: ensureArray(current.announcements).map((item) =>
            item.id === id
              ? {
                  ...item,
                  likes: item.likes.includes(userId)
                    ? item.likes.filter((entry) => entry !== userId)
                    : [...item.likes, userId],
                }
              : item
          ),
        }));
      },
      addAnnouncementComment(id, text) {
        if (!text.trim()) return;
        updateStore((current) => ({
          ...current,
          announcements: ensureArray(current.announcements).map((item) =>
            item.id === id
              ? { ...item, comments: [...item.comments, createComment(user, text)] }
              : item
          ),
        }));
      },
      createLostFound(payload) {
        if (!payload.title || !payload.description || !payload.location || !payload.status) {
          throw new Error("Veuillez renseigner les informations principales de l'objet.");
        }
        updateStore((current) => ({
          ...current,
          lostFound: [
            {
              id: `lost-${Date.now()}`,
              title: payload.title,
              description: payload.description,
              location: payload.location,
              status: payload.status,
              date: payload.date || "",
              image: payload.image || "",
              comments: [],
              createdBy: userId,
            },
            ...ensureArray(current.lostFound),
          ],
        }));
      },
      deleteLostFound(id) {
        updateStore((current) => ({
          ...current,
          lostFound: ensureArray(current.lostFound).filter((item) => item.id !== id || item.createdBy !== userId),
        }));
      },
      addLostFoundComment(id, text) {
        if (!text.trim()) return;
        updateStore((current) => ({
          ...current,
          lostFound: ensureArray(current.lostFound).map((item) =>
            item.id === id ? { ...item, comments: [...item.comments, createComment(user, text)] } : item
          ),
        }));
      },
      createPoll(payload) {
        if (!payload.title || !ensureArray(payload.options).filter((item) => item.label?.trim()).length || !payload.expiresAt) {
          throw new Error("Veuillez renseigner le titre, les options et la date limite.");
        }
        updateStore((current) => ({
          ...current,
          polls: [
            {
              id: `poll-${Date.now()}`,
              title: payload.title,
              description: payload.description || "",
              expiresAt: payload.expiresAt,
              createdBy: userId,
              options: payload.options
                .filter((item) => item.label?.trim())
                .map((item, index) => ({
                  id: `poll-opt-${Date.now()}-${index}`,
                  label: item.label.trim(),
                  votes: [],
                })),
            },
            ...ensureArray(current.polls),
          ],
        }));
      },
      deletePoll(id) {
        updateStore((current) => ({
          ...current,
          polls: ensureArray(current.polls).filter((item) => item.id !== id || item.createdBy !== userId),
        }));
      },
      votePoll(pollId, optionId) {
        updateStore((current) => ({
          ...current,
          polls: ensureArray(current.polls).map((poll) => {
            if (poll.id !== pollId) return poll;
            if (new Date(poll.expiresAt) < new Date()) {
              throw new Error("Ce sondage est expire.");
            }
            const alreadyVoted = poll.options.some((option) => option.votes.includes(userId));
            if (alreadyVoted) {
              throw new Error("Vous avez deja vote pour ce sondage.");
            }
            return {
              ...poll,
              options: poll.options.map((option) =>
                option.id === optionId ? { ...option, votes: [...option.votes, userId] } : option
              ),
            };
          }),
        }));
      },
      createJob(payload) {
        if (!payload.title || !payload.company || !payload.location || !payload.salary || !payload.description) {
          throw new Error("Veuillez renseigner les informations principales de l'offre.");
        }
        updateStore((current) => ({
          ...current,
          jobs: [
            {
              id: `job-${Date.now()}`,
              title: payload.title,
              company: payload.company,
              location: payload.location,
              salary: payload.salary,
              description: payload.description,
              type: "Emploi",
              likes: [],
              comments: [],
              applications: [],
              createdBy: userId,
            },
            ...ensureArray(current.jobs),
          ],
        }));
      },
      deleteJob(id) {
        updateStore((current) => ({
          ...current,
          jobs: ensureArray(current.jobs).filter((item) => item.id !== id || item.createdBy !== userId),
        }));
      },
      applyToJob(jobId) {
        updateStore((current) => ({
          ...current,
          jobs: ensureArray(current.jobs).map((job) =>
            job.id === jobId
              ? {
                  ...job,
                  applications: job.applications.some((item) => item.userId === userId)
                    ? job.applications
                    : [...job.applications, { userId, userName, createdAt: new Date().toISOString() }],
                }
              : job
          ),
        }));
      },
      createContent(payload) {
        if (!payload.title || !payload.description || !payload.kind) {
          throw new Error("Le titre, la description et le type de contenu sont obligatoires.");
        }
        updateStore((current) => ({
          ...current,
          contents: [
            {
              id: `content-${Date.now()}`,
              slug: `${slugify(payload.title)}-${Date.now()}`,
              kind: payload.kind,
              category: payload.category || "COMMUNAUTE",
              title: payload.title,
              author: userName,
              dateLabel: "A l'instant",
              cover: payload.cover || "",
              description: payload.description,
              likes: [],
              comments: [],
              shares: 0,
              createdBy: userId,
              createdAt: new Date().toISOString(),
            },
            ...ensureArray(current.contents),
          ],
        }));
      },
      deleteContent(contentId) {
        updateStore((current) => ({
          ...current,
          contents: ensureArray(current.contents).filter((item) => item.id !== contentId || item.createdBy !== userId),
        }));
      },
      toggleContentLike(contentId) {
        updateStore((current) => {
          let shouldNotify = false;
          let targetItem = null;
          const contents = ensureArray(current.contents).map((item) => {
            if (item.id !== contentId) return item;
            const alreadyLiked = item.likes.includes(userId);
            shouldNotify = !alreadyLiked;
            targetItem = item;
            return {
              ...item,
              likes: alreadyLiked
                ? item.likes.filter((entry) => entry !== userId)
                : [...item.likes, userId],
            };
          });

          return {
            ...current,
            contents,
            notifications: shouldNotify ? appendInteractionNotification(current, targetItem, "a aime") : ensureArray(current.notifications),
          };
        });
      },
      addContentComment(contentId, text) {
        if (!text.trim()) return;
        updateStore((current) => {
          let targetItem = null;
          const comment = createComment(user, text);
          const contents = ensureArray(current.contents).map((item) => {
            if (item.id !== contentId) return item;
            targetItem = item;
            return { ...item, comments: [...ensureArray(item.comments), comment] };
          });

          return {
            ...current,
            contents,
            notifications: appendInteractionNotification(current, targetItem, "a commente"),
          };
        });
      },
      shareContent(contentId) {
        updateStore((current) => {
          let targetItem = null;
          const contents = ensureArray(current.contents).map((item) => {
            if (item.id !== contentId) return item;
            targetItem = item;
            return { ...item, shares: Number(item.shares || 0) + 1 };
          });

          return {
            ...current,
            contents,
            notifications: appendInteractionNotification(current, targetItem, "a partage"),
          };
        });
      },
      markNotificationsRead() {
        updateStore((current) => ({
          ...current,
          notifications: ensureArray(current.notifications).map((item) =>
            item.recipientId === userId
              ? { ...item, unreadBy: ensureArray(item.unreadBy).filter((entry) => entry !== userId) }
              : item
          ),
        }));
      },
    };
  }, [remoteMessagingEnabled, store.conversations, token, user, userId, userName]);

  const derived = useMemo(() => ({
    rides: ensureArray(store.rides),
    announcements: ensureArray(store.announcements),
    lostFound: ensureArray(store.lostFound),
    polls: ensureArray(store.polls).map((poll) => ({
      ...poll,
      expired: new Date(poll.expiresAt) < new Date(),
      totalVotes: poll.options.reduce((sum, option) => sum + option.votes.length, 0),
      hasVoted: poll.options.some((option) => option.votes.includes(userId)),
    })),
    jobs: ensureArray(store.jobs),
    contents: ensureArray(store.contents).map((item) => ({
      ...item,
      dateLabel: formatRelativeTime(item.createdAt),
    })),
    directoryContacts: token ? ensureArray(store.directoryContacts) : (ensureArray(store.directoryContacts).length ? ensureArray(store.directoryContacts) : ensureArray(FALLBACK_COMMUNITY_DATA.directoryContacts)),
    conversations: ensureArray(store.conversations)
      .filter((conversation) => {
        const members = ensureArray(conversation.members);
        const allowedByMember = !members.length || members.includes(userId);
        const allowedByMode = token ? Boolean(conversation.remote) : true;
        return allowedByMember && allowedByMode;
      })
      .map((conversation) => {
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        return {
          ...conversation,
          favorite: conversation.favoriteBy.includes(userId),
          unread: conversation.unreadBy.includes(userId),
          preview: lastMessage?.kind === "audio"
            ? "Message vocal"
            : lastMessage?.kind === "image"
              ? (lastMessage?.text || "Image")
              : (lastMessage?.text || "Aucun message"),
          date: lastMessage
            ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(lastMessage.createdAt))
            : "-",
        };
      })
      .sort((a, b) => {
        const aDate = a.messages[a.messages.length - 1]?.createdAt || 0;
        const bDate = b.messages[b.messages.length - 1]?.createdAt || 0;
        return new Date(bDate) - new Date(aDate);
      }),
    notifications: [
      ...ensureArray(store.notifications)
        .filter((item) => item.recipientId === userId)
        .map((item) => ({
          ...item,
          unread: ensureArray(item.unreadBy).includes(userId),
        })),
      ...ensureArray(store.conversations)
        .filter((conversation) => {
          const members = ensureArray(conversation.members);
          const allowedByMember = !members.length || members.includes(userId);
          const allowedByMode = token ? Boolean(conversation.remote) : true;
          return allowedByMember && allowedByMode && ensureArray(conversation.unreadBy).includes(userId);
        })
        .map((conversation) => {
          const lastMessage = conversation.messages[conversation.messages.length - 1];
          return {
            id: `conversation-unread-${conversation.id}`,
            title: conversation.name || "Nouveau message",
            message: lastMessage?.kind === "audio" ? "Message vocal non lu." : (lastMessage?.text || "Vous avez recu un nouveau message."),
            unread: true,
            createdAt: lastMessage?.createdAt || new Date().toISOString(),
            conversationId: conversation.id,
          };
        }),
    ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    currentUserId: userId,
  }), [store, token, userId]);

  return { data: derived, actions };
}
