import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function formatDateTimeLabel(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function StudentPageHeader({ title, subtitle, Icon, icon = "grid", action, backTo }) {
  return (
    <div className="studentv2-page-content">
      <div className="studentv2-page-banner compact studenthub-banner">
        <div className="studenthub-banner-main">
          {backTo ? (
            <Link to={backTo} className="studenthub-back-link">
              <Icon name="arrowLeft" />
              <span>Retour</span>
            </Link>
          ) : null}
          <div className="studenthub-banner-copy">
            <div className="studenthub-banner-text">
              <h1>{title}</h1>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
          </div>
        </div>
        {action ? <div className="studenthub-banner-action">{action}</div> : null}
      </div>
    </div>
  );
}

function NetworkContentDisabledView({
  title,
  subtitle = "Les publications de cette section ont ete retirees de l'espace reseau.",
  backTo = "/dashboard/laureat",
  Icon,
}) {
  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title={title} subtitle={subtitle} Icon={Icon} backTo={backTo} />
      <section className="studenthub-panel">
        <div className="studentv2-empty-state">
          <h3>Aucune publication disponible</h3>
          <p>Cette section ne contient plus de publications dans la partie reseau.</p>
        </div>
      </section>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="studenthub-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function FormSection({ title, children }) {
  return (
    <section className="studenthub-form-section">
      <div className="studenthub-section-title">{title}</div>
      <div className="studenthub-form-grid">{children}</div>
    </section>
  );
}

function CommentsBlock({
  items,
  draft,
  onDraftChange,
  onSubmit,
  Icon,
  placeholder = "Ajouter un commentaire",
  wrapperClassName = "",
  formClassName = "",
}) {
  return (
    <section className={`studenthub-comments ${wrapperClassName}`.trim()}>
      {items?.length ? (
        <div className="studenthub-comment-list">
          {items.map((comment) => (
            <article key={comment.id} className="studenthub-comment-item">
              <div className="studenthub-mini-avatar">{comment.author?.charAt(0) || "E"}</div>
              <div>
                <strong>{comment.author}</strong>
                <span>{formatDateTimeLabel(comment.createdAt)}</span>
                <p>{comment.text}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="studenthub-empty-inline">Aucun commentaire - soyez le premier !</div>
      )}

      <div className={`studenthub-comment-form ${formClassName}`.trim()}>
        <input className="studenthub-input" value={draft} onChange={(event) => onDraftChange(event.target.value)} placeholder={placeholder} />
        <button type="button" className="studenthub-primary-button icon comment-send-btn" onClick={onSubmit}>
          <Icon name="send" />
        </button>
      </div>
    </section>
  );
}

function toggleInMap(map, key, initial = "") {
  return {
    ...map,
    [key]: map[key] ?? initial,
  };
}

function AnnouncementCard({ item, Icon, currentUserId, onLike, onDelete, onEdit, draftComment, setDraftComment, onComment }) {
  return (
    <article className="studenthub-card studenthub-card-hover">
      <div className="studenthub-card-top">
        <span className={`studenthub-badge category-${item.category}`}>{item.category}</span>
        <span className="studenthub-location">{item.city}</span>
      </div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      {item.image ? <img src={item.image} alt={item.title} className="studenthub-card-media" /> : null}
      <div className="studenthub-price">{item.price}</div>
      <div className="studenthub-engagement">
        <button type="button" className="studenthub-ghost-action" onClick={() => onLike(item.id)}>
          <Icon name="heart" /> {item.likes.length}
        </button>
        <span><Icon name="comment" /> {item.comments.length}</span>
      </div>
      <CommentsBlock
        items={item.comments}
        draft={draftComment}
        onDraftChange={(value) => setDraftComment(item.id, value)}
        onSubmit={() => onComment(item.id)}
        Icon={Icon}
      />
      {item.createdBy === currentUserId ? (
        <div className="studenthub-action-row">
          <button type="button" className="studenthub-secondary-button inline" onClick={() => onEdit(item.id)}>
            <Icon name="edit" /> Modifier
          </button>
          <button type="button" className="studenthub-danger-button inline" onClick={() => onDelete(item.id)}>
            Supprimer
          </button>
        </div>
      ) : null}
    </article>
  );
}

function AnnouncementForm({ Icon, initialValue, onSubmit, submitLabel, error }) {
  const [form, setForm] = useState(initialValue);

  return (
    <form
      className="studenthub-form-card"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form, setForm);
      }}
    >
      {error ? <div className="studenthub-empty-inline">{error}</div> : null}
      <FormSection title="Contenu">
        <FormField label="Titre">
          <input className="studenthub-input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Titre de l'annonce" />
        </FormField>
        <FormField label="Description">
          <textarea className="studenthub-input studenthub-textarea" rows="5" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Decrivez votre annonce" />
        </FormField>
      </FormSection>
      <FormSection title="Details">
        <FormField label="Prix">
          <input className="studenthub-input" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} placeholder="0 MAD" />
        </FormField>
        <FormField label="Ville">
          <input className="studenthub-input" value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} placeholder="Casablanca" />
        </FormField>
        <FormField label="Categorie">
          <select className="studenthub-input" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>
            <option value="logement">logement</option>
            <option value="oeuvre">oeuvre</option>
            <option value="materiel">materiel</option>
            <option value="livres">livres</option>
          </select>
        </FormField>
      </FormSection>
      <FormSection title="Medias">
        <FormField label="Image">
          <input className="studenthub-input" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} placeholder="Lien image optionnel" />
        </FormField>
      </FormSection>
      <div className="studenthub-form-actions">
        <button type="submit" className="studenthub-primary-button">{submitLabel}</button>
      </div>
    </form>
  );
}

function RideListCard({ ride, Icon, currentUserId, onDelete }) {
  return (
    <article className="studenthub-card studenthub-card-hover">
      <div className="studenthub-card-top">
        <span className="studenthub-badge info">Covoiturage</span>
        <span className="studenthub-location">{ride.date}</span>
      </div>
      <h3>{ride.from} → {ride.to}</h3>
      <strong className="studenthub-subhead">{ride.time} • {ride.contact}</strong>
      <p>{ride.description}</p>
      {ride.image ? <img src={ride.image} alt={ride.from} className="studenthub-card-media" /> : null}
      <div className="studenthub-meta-line">
        <span><Icon name="users" /> {ride.seats} place(s)</span>
        <span><Icon name="mapPin" /> {ride.price}</span>
      </div>
      <div className="studenthub-action-row">
        {ride.createdBy === currentUserId ? (
          <button type="button" className="studenthub-danger-button inline" onClick={() => onDelete(ride.id)}>
            Supprimer
          </button>
        ) : null}
      </div>
    </article>
  );
}

function PollCard({ poll, Icon, currentUserId, onVote, onDelete }) {
  return (
    <article className="studenthub-card">
      <div className="studenthub-card-top">
        <span className={`studenthub-badge ${poll.expired ? "danger" : "info"}`}>{poll.expired ? "Expire" : "Actif"}</span>
        <span className="studenthub-location">Limite: {poll.expiresAt}</span>
      </div>
      <h3>{poll.title}</h3>
      <p>{poll.description}</p>
      <div className="studenthub-stack">
        {poll.options.map((option) => {
          const votes = option.votes.length;
          const percentage = poll.totalVotes ? Math.round((votes / poll.totalVotes) * 100) : 0;
          return (
            <button
              key={option.id}
              type="button"
              className="studenthub-poll-option"
              onClick={() => onVote(poll.id, option.id)}
              disabled={poll.expired || poll.hasVoted}
            >
              <div className="studenthub-poll-option-top">
                <span>{option.label}</span>
                <strong>{votes} vote(s) • {percentage}%</strong>
              </div>
              <span className="studenthub-poll-bar"><span style={{ width: `${percentage}%` }} /></span>
            </button>
          );
        })}
      </div>
      {poll.createdBy === currentUserId ? (
        <div className="studenthub-action-row">
          <button type="button" className="studenthub-danger-button inline" onClick={() => onDelete(poll.id)}>
            Supprimer
          </button>
        </div>
      ) : null}
    </article>
  );
}

function JobCard({ item, Icon, currentUserId, onApply, onDelete }) {
  return (
    <article className="studenthub-card studenthub-card-hover">
      <div className="studenthub-card-icon">
        <Icon name="briefcase" />
      </div>
      <div className="studenthub-card-top">
        <span className="studenthub-badge info">{item.type}</span>
      </div>
      <h3>{item.title}</h3>
      <strong className="studenthub-subhead">{item.company}</strong>
      <p>{item.description}</p>
      <div className="studenthub-meta-line">
        <span><Icon name="mapPin" /> {item.location}</span>
      </div>
      <div className="studenthub-price studenthub-price-green">{item.salary}</div>
      <div className="studenthub-meta-line">
        <span>Candidatures: {item.applications.length}</span>
      </div>
      <div className="studenthub-action-row">
        <button type="button" className="studenthub-primary-button" onClick={() => onApply(item.id)}>
          Postuler
        </button>
        {item.createdBy === currentUserId ? (
          <button type="button" className="studenthub-danger-button inline" onClick={() => onDelete(item.id)}>
            Supprimer
          </button>
        ) : null}
      </div>
    </article>
  );
}

function ContentCard({ item, Icon, currentUserId, onLike, onOpen, onDelete }) {
  return (
    <article className="studenthub-news-card" onClick={() => onOpen(item.slug)} role="button" tabIndex={0}>
      {item.cover ? <img src={item.cover} alt={item.title} className="studenthub-news-cover" /> : null}
      <div className="studenthub-news-body">
        <span className="studenthub-badge institutional">{item.category}</span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="studenthub-author-row">
          <div className="studenthub-mini-avatar">{item.author?.charAt(0) || "A"}</div>
          <div>
            <strong>{item.author}</strong>
            <span>{item.dateLabel}</span>
          </div>
        </div>
        <div className="studenthub-engagement studenthub-post-actions">
          <div className="studenthub-post-actions-left">
            <button type="button" className="studenthub-ghost-action" onClick={(event) => { event.stopPropagation(); onLike(item.id); }}>
              <Icon name="heart" /> {item.likes.length}
            </button>
            <span><Icon name="comment" /> {item.comments.length}</span>
          </div>
          {item.createdBy === currentUserId ? (
            <button type="button" className="studenthub-danger-button inline studenthub-delete-btn" onClick={(event) => { event.stopPropagation(); onDelete(item.id); }}>
              Supprimer
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function MessagesPanel({ conversations, directoryContacts, currentUserId, Icon, actions }) {
  const [search, setSearch] = useState("");
  const [activeConversationId, setActiveConversationId] = useState(conversations[0]?.id || "");
  const [selectedContact, setSelectedContact] = useState(null);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [actionError, setActionError] = useState("");
  const messagesEndRef = useRef(null);
  const hasSearch = search.trim().length > 0;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return conversations.filter((conversation) => {
      if (!query) return true;
      const haystack = `${conversation.name} ${conversation.preview || ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [conversations, search]);

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return directoryContacts.filter((contact) => `${contact.name} ${contact.role || ""} ${contact.subject || ""}`.toLowerCase().includes(query));
  }, [directoryContacts, search]);

  const activeConversation = conversations.find((item) => item.id === activeConversationId) || filtered[0] || conversations[0] || null;
  const selectedContactConversation = selectedContact
    ? conversations.find((conversation) => {
        const members = Array.isArray(conversation.members) ? conversation.members : [];
        return members.includes(selectedContact.id) || conversation.name === selectedContact.name;
      }) || null
    : null;
  const chatConversation = activeConversation?.id === activeConversationId
    ? activeConversation
    : (selectedContactConversation || activeConversation);
  const chatTarget = chatConversation || selectedContact;

  useEffect(() => {
    if (selectedContactConversation?.id && selectedContactConversation.id !== activeConversationId) {
      setActiveConversationId(selectedContactConversation.id);
    }
  }, [activeConversationId, selectedContactConversation]);

  useEffect(() => {
    if (!conversations.length || selectedContact) return;
    if (!activeConversationId || !conversations.some((item) => item.id === activeConversationId)) {
      setActiveConversationId(conversations[0].id);
    }
  }, [activeConversationId, conversations, selectedContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatConversation?.id, chatConversation?.messages?.length]);

  async function handleOpenContact(contact) {
    try {
      setActionError("");
      setSelectedContact(contact);
      const id = await actions.openDirectoryConversation(contact);
      setActiveConversationId(id);
      setMobileChatOpen(true);
      if (id) {
        await actions.markConversationRead(id);
      }
    } catch (error) {
      setActionError(error.message || "Impossible d'ouvrir cette conversation.");
    }
  }

  async function handleSendMessage() {
    if (!draft.trim()) return;
    try {
      setActionError("");
      let conversationId = chatConversation?.id || activeConversation?.id || "";
      if (!conversationId && selectedContact) {
        conversationId = await actions.openDirectoryConversation(selectedContact);
        setActiveConversationId(conversationId);
      }
      if (!conversationId) return;
      await actions.sendMessage(conversationId, { text: draft });
      setActiveConversationId(conversationId);
      setDraft("");
    } catch (error) {
      setActionError(error.message || "Impossible d'envoyer le message.");
    }
  }

  return (
    <section className={`studenthub-messaging-shell${mobileChatOpen ? " chat-open" : ""}`}>
      <aside className="studenthub-messaging-sidebar">
        <div className="studenthub-messaging-sidebar-top">
          <div>
            <div className="studenthub-messaging-kicker">Conversations</div>
            <h2>Messagerie</h2>
          </div>
          <span className="studenthub-messaging-counter">{filtered.length}</span>
        </div>

        <div className="studenthub-search studenthub-messaging-search">
          <Icon name="search" />
          <input className="studenthub-input with-icon" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un etudiant ou un enseignant..." />
        </div>

        {actionError ? <div className="studenthub-empty-inline">{actionError}</div> : null}

        {hasSearch ? (
          <div className="studenthub-messaging-directory">
            <div className="studenthub-messaging-subtitle">Resultats</div>
            <div className="studenthub-messaging-directory-list">
              {filteredContacts.map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  className="studenthub-message-button studenthub-messaging-directory-item"
                  onClick={() => handleOpenContact(contact)}
                  aria-label={`Ouvrir la conversation avec ${contact.name}`}
                >
                  <div className="studenthub-mini-avatar">{contact.name.charAt(0)}</div>
                  <div className="studenthub-message-copy">
                    <strong>{contact.name}</strong>
                    <p>{contact.role || "Utilisateur"}{contact.subject ? ` - ${contact.subject}` : ""}</p>
                  </div>
                </button>
              ))}
              {!filteredContacts.length ? <div className="studenthub-empty-inline">Aucun contact trouve.</div> : null}
            </div>
          </div>
        ) : null}

        <div className="studenthub-messaging-subtitle">Discussions recentes</div>
        <div className="studenthub-message-list studenthub-messaging-thread-list">
          {filtered.map((thread) => (
            <button
              key={thread.id}
              type="button"
              className={`studenthub-message-button studenthub-messaging-thread${activeConversation?.id === thread.id ? " active" : ""}`}
              onClick={async () => {
                setSelectedContact(null);
                setActiveConversationId(thread.id);
                setMobileChatOpen(true);
                await actions.markConversationRead(thread.id);
              }}
            >
              <div className="studenthub-mini-avatar">{thread.name.charAt(0)}</div>
              <div className="studenthub-message-copy">
                <div className="studenthub-messaging-thread-topline">
                  <strong>{thread.name}</strong>
                  <span>{thread.date}</span>
                </div>
                <p>{thread.preview}</p>
              </div>
              {thread.unread ? <span className="studenthub-messaging-unread-badge">1</span> : null}
            </button>
          ))}
          {!filtered.length ? <div className="studenthub-empty-inline">Aucune conversation pour le moment.</div> : null}
        </div>
      </aside>

      <div className="studenthub-chat-panel studenthub-messaging-chat">
        {chatTarget ? (
          <>
            <div className="studenthub-chat-head studenthub-messaging-chat-head">
              <button
                type="button"
                className="studenthub-secondary-button inline studenthub-messaging-back"
                onClick={() => setMobileChatOpen(false)}
              >
                <Icon name="arrowLeft" />
                <span>Retour</span>
              </button>
              <div className="studenthub-messaging-contact">
                <div className="studenthub-mini-avatar">{chatTarget.name.charAt(0)}</div>
                <div>
                  <strong>{chatTarget.name}</strong>
                  <span>
                    {selectedContact?.id === chatTarget.id
                      ? `${selectedContact.role || "Contact"}${selectedContact.subject ? ` - ${selectedContact.subject}` : ""}`
                      : chatTarget.type === "group"
                        ? "Groupe de discussion"
                        : "Discussion directe"}
                  </span>
                </div>
              </div>
            </div>

            <div className="studenthub-chat-body studenthub-messaging-chat-body">
              {chatConversation?.messages?.length ? chatConversation.messages.map((message) => (
                <article key={message.id} className={`studenthub-chat-bubble studenthub-messaging-bubble${message.senderId === currentUserId ? " self" : ""}`}>
                  {message.senderId === currentUserId ? null : <strong>{message.senderName}</strong>}
                  {message.kind !== "audio" && message.text ? <p>{message.text}</p> : null}
                  {message.kind === "audio" ? <p>{`Message vocal (${message.duration})`}</p> : null}
                  {message.kind === "image" && message.image ? <img src={message.image} alt="Image envoyee" className="studenthub-chat-image" /> : null}
                  <span>{formatDateTimeLabel(message.createdAt)}</span>
                </article>
              )) : (
                <div className="studenthub-empty-inline">Aucun message pour le moment. Ecrivez votre premier message.</div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="studenthub-chat-actions studenthub-messaging-composer">
              <textarea
                className="studenthub-input studenthub-messaging-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ecrire un message..."
              />
              <button type="button" className="studenthub-primary-button icon studenthub-messaging-send" onClick={handleSendMessage} aria-label="Envoyer le message">
                <Icon name="send" />
              </button>
            </div>
          </>
        ) : (
          <div className="studenthub-empty-inline">Choisissez un etudiant ou un enseignant pour commencer.</div>
        )}
      </div>
    </section>
  );
}

function CovoiturageView({ Icon, community, actions, currentUserId, setToast, baseRoute = "/dashboard/etudiant", createRoute = "/dashboard/etudiant/covoiturage/nouveau" }) {
  const [filters, setFilters] = useState({ from: "", to: "", date: "", seats: "" });

  const rides = useMemo(() => community.rides.filter((ride) => {
    const matchesFrom = !filters.from || ride.from.toLowerCase().includes(filters.from.toLowerCase());
    const matchesTo = !filters.to || ride.to.toLowerCase().includes(filters.to.toLowerCase());
    const matchesDate = !filters.date || ride.date === filters.date;
    const matchesSeats = !filters.seats || Number(ride.seats) >= Number(filters.seats);
    return matchesFrom && matchesTo && matchesDate && matchesSeats;
  }), [community.rides, filters]);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Covoiturage" subtitle="Trajets campus avec recherche, reservation et contact conducteur" Icon={Icon} icon="mapPin" backTo={baseRoute} action={createRoute ? <Link to={createRoute} className="studenthub-primary-button compact">Ajouter</Link> : null} />

      <section className="studenthub-form-card">
        <FormSection title="Recherche">
          <FormField label="Ville depart">
            <input className="studenthub-input" value={filters.from} onChange={(event) => setFilters((current) => ({ ...current, from: event.target.value }))} placeholder="Ville depart" />
          </FormField>
          <FormField label="Ville destination">
            <input className="studenthub-input" value={filters.to} onChange={(event) => setFilters((current) => ({ ...current, to: event.target.value }))} placeholder="Ville destination" />
          </FormField>
          <FormField label="Date">
            <input className="studenthub-input" type="date" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} />
          </FormField>
          <FormField label="Places minimum">
            <input className="studenthub-input" type="number" min="1" value={filters.seats} onChange={(event) => setFilters((current) => ({ ...current, seats: event.target.value }))} placeholder="1" />
          </FormField>
        </FormSection>
      </section>

      <section className="studenthub-grid studenthub-grid-2">
        {rides.map((ride) => (
          <RideListCard
            key={ride.id}
            ride={ride}
            Icon={Icon}
            currentUserId={currentUserId}
            onDelete={(rideId) => {
              actions.deleteRide(rideId);
              setToast("Trajet supprime.");
            }}
          />
        ))}
      </section>
    </div>
  );
}

function CovoiturageComposerView({ Icon, actions, setToast, baseRoute = "/dashboard/etudiant/covoiturage" }) {
  const [form, setForm] = useState({
    from: "",
    to: "",
    date: "",
    time: "",
    seats: "",
    price: "",
    description: "",
    contact: "",
  });

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Nouveau trajet" subtitle="Publiez un trajet de covoiturage pour les etudiants" Icon={Icon} icon="mapPin" backTo={baseRoute} />
      <form
        className="studenthub-form-card"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createRide(form);
            setToast("Trajet publie avec succes.");
            setForm({ from: "", to: "", date: "", time: "", seats: "", price: "", description: "", contact: "" });
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <FormSection title="Publier un trajet">
          <FormField label="Ville depart">
            <input className="studenthub-input" value={form.from} onChange={(event) => setForm((current) => ({ ...current, from: event.target.value }))} />
          </FormField>
          <FormField label="Ville destination">
            <input className="studenthub-input" value={form.to} onChange={(event) => setForm((current) => ({ ...current, to: event.target.value }))} />
          </FormField>
          <FormField label="Date">
            <input className="studenthub-input" type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} />
          </FormField>
          <FormField label="Heure">
            <input className="studenthub-input" type="time" value={form.time} onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))} />
          </FormField>
          <FormField label="Places disponibles">
            <input className="studenthub-input" type="number" min="1" value={form.seats} onChange={(event) => setForm((current) => ({ ...current, seats: event.target.value }))} />
          </FormField>
          <FormField label="Prix">
            <input className="studenthub-input" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
          <FormField label="Contact">
            <input className="studenthub-input" value={form.contact} onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))} />
          </FormField>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Publier</button>
        </div>
      </form>
    </div>
  );
}

function AnnouncementsView({
  Icon,
  community,
  actions,
  currentUserId,
  setToast,
  baseRoute = "/dashboard/etudiant",
  createRoute = "/dashboard/etudiant/annonces/nouveau",
}) {
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editingId, setEditingId] = useState("");
  const [draftComments, setDraftComments] = useState({});
  const navigate = useNavigate();

  const items = useMemo(() => community.announcements.filter((item) => !categoryFilter || item.category === categoryFilter), [community.announcements, categoryFilter]);

  const editingItem = items.find((item) => item.id === editingId);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader
        title="Annonces"
        subtitle="Creation, edition, commentaires, likes et filtrage par categorie"
        Icon={Icon}
        icon="announcement"
        backTo={baseRoute}
        action={createRoute ? (
          <Link to={createRoute} className="studenthub-primary-button compact">
            Ajouter
          </Link>
        ) : null}
      />

      <section className="studenthub-panel">
        <div className="studenthub-filter-row">
          {["", "logement", "oeuvre", "materiel", "livres"].map((filter) => (
            <button key={filter || "all"} type="button" className={`studenthub-filter-pill${categoryFilter === filter ? " active" : ""}`} onClick={() => setCategoryFilter(filter)}>
              {filter || "Toutes"}
            </button>
          ))}
        </div>
      </section>

      {editingItem ? (
        <AnnouncementForm
          key={editingItem.id}
          Icon={Icon}
          initialValue={{
            title: editingItem.title,
            description: editingItem.description,
            city: editingItem.city,
            category: editingItem.category,
            price: editingItem.price,
            image: editingItem.image || "",
          }}
          submitLabel="Enregistrer"
          onSubmit={(form) => {
            actions.updateAnnouncement(editingItem.id, form);
            setToast("Annonce modifiee.");
            setEditingId("");
          }}
        />
      ) : null}

      <section className="studenthub-grid studenthub-grid-2">
        {items.map((item) => (
          <AnnouncementCard
            key={item.id}
            item={item}
            Icon={Icon}
            currentUserId={currentUserId}
            onLike={(id) => actions.toggleAnnouncementLike(id)}
            onDelete={(id) => {
              actions.deleteAnnouncement(id);
              setToast("Annonce supprimee.");
            }}
            onEdit={(id) => setEditingId(id)}
            draftComment={draftComments[item.id] || ""}
            setDraftComment={(id, value) => setDraftComments((current) => ({ ...current, [id]: value }))}
            onComment={(id) => {
              actions.addAnnouncementComment(id, draftComments[id] || "");
              setDraftComments((current) => ({ ...current, [id]: "" }));
            }}
          />
        ))}
      </section>
    </div>
  );
}

function AnnouncementComposerView({ Icon, actions, setToast, baseRoute = "/dashboard/etudiant/annonces" }) {
  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Nouvelle annonce" subtitle="Diffusez une annonce utile a la communaute etudiante" Icon={Icon} icon="plus" backTo={baseRoute} />
      <AnnouncementForm
        Icon={Icon}
        initialValue={{ title: "", description: "", city: "", category: "logement", price: "", image: "" }}
        submitLabel="Publier"
        onSubmit={(form, reset) => {
          try {
            actions.createAnnouncement(form);
            setToast("Annonce publiee.");
            reset({ title: "", description: "", city: "", category: "logement", price: "", image: "" });
          } catch (error) {
            setToast(error.message);
          }
        }}
      />
    </div>
  );
}

function LostFoundView({
  Icon,
  community,
  actions,
  currentUserId,
  setToast,
  baseRoute = "/dashboard/etudiant",
  createRoute = "/dashboard/etudiant/objets-perdus/nouveau",
  messagesRoute = "/dashboard/etudiant/messages",
}) {
  const [search, setSearch] = useState("");
  const [draftComments, setDraftComments] = useState({});
  const navigate = useNavigate();
  const items = useMemo(() => community.lostFound.filter((item) => {
    const hay = `${item.title} ${item.description} ${item.location}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  }), [community.lostFound, search]);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Objets perdus" subtitle="Publication, recherche, commentaires et contact utilisateur" Icon={Icon} icon="search" backTo={baseRoute} action={createRoute ? <Link to={createRoute} className="studenthub-primary-button compact">Ajouter</Link> : null} />
      <section className="studenthub-panel">
        <div className="studenthub-search">
          <Icon name="search" />
          <input className="studenthub-input with-icon" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un objet, un lieu..." />
        </div>
      </section>
      <section className="studenthub-grid studenthub-grid-2 lost-items-grid">
        {items.map((item) => (
          <article key={item.id} className="studenthub-card studenthub-card-hover lost-item-card">
            <div className="studenthub-card-top">
              <span className={`studenthub-badge ${item.status === "Trouve" ? "success" : "danger"}`}>{item.status}</span>
            </div>
            <h3 className="lost-item-title">{item.title}</h3>
            <p className="lost-item-description">{item.description}</p>
            <div className="studenthub-meta-line lost-item-meta">
              <span><Icon name="mapPin" /> {item.location}</span>
              <span><Icon name="comment" /> {item.comments.length}</span>
            </div>
            <div className="studenthub-action-row lost-item-actions">
              <button type="button" className="studenthub-secondary-button inline" onClick={() => { actions.contactPerson(item.createdBy === "system" ? "Administration AAT" : "Utilisateur campus", item.title); setToast("Conversation ouverte pour cet objet."); navigate(messagesRoute); }}>
                Contacter
              </button>
              {item.createdBy === currentUserId ? (
                <button type="button" className="studenthub-danger-button inline" onClick={() => { actions.deleteLostFound(item.id); setToast("Objet supprime."); }}>
                  Supprimer
                </button>
              ) : null}
            </div>
            <CommentsBlock
              items={item.comments}
              draft={draftComments[item.id] || ""}
              onDraftChange={(value) => setDraftComments((current) => ({ ...current, [item.id]: value }))}
              onSubmit={() => {
                actions.addLostFoundComment(item.id, draftComments[item.id] || "");
                setDraftComments((current) => ({ ...current, [item.id]: "" }));
              }}
              Icon={Icon}
              wrapperClassName="lost-item-comments"
              formClassName="comment-form"
            />
          </article>
        ))}
      </section>
    </div>
  );
}

function LostFoundComposerView({ Icon, actions, setToast, baseRoute = "/dashboard/etudiant/objets-perdus" }) {
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "", status: "Perdu", image: "" });
  const [isReadingImage, setIsReadingImage] = useState(false);
  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Declarer un objet" subtitle="Publiez rapidement un signalement perdu ou trouve" Icon={Icon} icon="search" backTo={baseRoute} />
      <form
        className="studenthub-form-card"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createLostFound(form);
            setToast("Objet publie.");
            setForm({ title: "", description: "", date: "", location: "", status: "Perdu", image: "" });
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <FormSection title="Signalement">
          <FormField label="Titre">
            <input className="studenthub-input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="5" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
          <FormField label="Date de perte">
            <input className="studenthub-input" type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} />
          </FormField>
          <FormField label="Lieu">
            <input className="studenthub-input" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
          </FormField>
          <FormField label="Statut">
            <div className="studenthub-toggle-row">
              {["Perdu", "Trouve"].map((item) => (
                <button key={item} type="button" className={`studenthub-toggle-button${form.status === item ? " active" : ""}`} onClick={() => setForm((current) => ({ ...current, status: item }))}>
                  {item}
                </button>
              ))}
            </div>
          </FormField>
          <FormField label="Image">
            <input
              className="studenthub-input"
              type="file"
              accept="image/*"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setIsReadingImage(true);
                try {
                  const image = await readFileAsDataUrl(file);
                  setForm((current) => ({ ...current, image }));
                } catch (error) {
                  setToast(error.message);
                } finally {
                  setIsReadingImage(false);
                  event.target.value = "";
                }
              }}
            />
            <small className="studenthub-field-hint">Choisissez une photo depuis vos fichiers ou la galerie.</small>
            {form.image ? (
              <div className="studenthub-upload-preview">
                <img src={form.image} alt="Apercu de l'objet" className="studenthub-card-media" />
                <button type="button" className="studenthub-ghost-action" onClick={() => setForm((current) => ({ ...current, image: "" }))}>
                  Retirer l'image
                </button>
              </div>
            ) : null}
            {isReadingImage ? <small className="studenthub-field-hint">Chargement de l'image...</small> : null}
          </FormField>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Publier</button>
        </div>
      </form>
    </div>
  );
}

function PollsView({ Icon, community, actions, currentUserId, setToast, baseRoute = "/dashboard/etudiant", createRoute = "/dashboard/etudiant/sondages/nouveau" }) {
  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Sondages" subtitle="Votes et consultations du campus" Icon={Icon} icon="poll" backTo={baseRoute} action={createRoute ? <Link to={createRoute} className="studenthub-primary-button compact">Ajouter</Link> : null} />
      <section className="studenthub-stack">
        {community.polls.map((poll) => (
          <PollCard key={poll.id} poll={poll} Icon={Icon} currentUserId={currentUserId} onVote={(pollId, optionId) => {
            try {
              actions.votePoll(pollId, optionId);
              setToast("Vote enregistre.");
            } catch (error) {
              setToast(error.message);
            }
          }} onDelete={(pollId) => { actions.deletePoll(pollId); setToast("Sondage supprime."); }} />
        ))}
      </section>
    </div>
  );
}

function PollComposerView({ Icon, community, actions, setToast, baseRoute = "/dashboard/etudiant/sondages" }) {
  const [options, setOptions] = useState([{ label: "Option 1" }, { label: "Option 2" }]);
  const [form, setForm] = useState({ title: "", description: "", expiresAt: "" });

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Nouveau sondage" subtitle="Creation, vote unique, resultats automatiques et expiration" Icon={Icon} icon="poll" backTo={baseRoute} />
      <form
        className="studenthub-form-card"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createPoll({ ...form, options });
            setToast("Sondage publie.");
            setForm({ title: "", description: "", expiresAt: "" });
            setOptions([{ label: "Option 1" }, { label: "Option 2" }]);
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <FormSection title="Contenu">
          <FormField label="Titre">
            <input className="studenthub-input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
        </FormSection>
        <FormSection title="Options du sondage">
          {options.map((option, index) => (
            <FormField key={`opt-${index}`} label={`Option ${index + 1}`}>
              <input className="studenthub-input" value={option.label} onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} />
            </FormField>
          ))}
          <button type="button" className="studenthub-secondary-button inline" onClick={() => setOptions((current) => [...current, { label: `Option ${current.length + 1}` }])}>
            <Icon name="plus" /> Ajouter option
          </button>
        </FormSection>
        <FormSection title="Date limite">
          <FormField label="Date expiration">
            <input className="studenthub-input" type="date" value={form.expiresAt} onChange={(event) => setForm((current) => ({ ...current, expiresAt: event.target.value }))} />
          </FormField>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Publier</button>
        </div>
      </form>
    </div>
  );
}

function JobsView({ Icon, community, actions, currentUserId, setToast }) {
  const [search, setSearch] = useState("");
  const items = useMemo(() => community.jobs.filter((item) => {
    const hay = `${item.title} ${item.company} ${item.location}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  }), [community.jobs, search]);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Stages & Emplois" subtitle="Creation d'offres, recherche, filtrage et sauvegarde des candidatures" Icon={Icon} icon="briefcase" backTo="/dashboard/etudiant" action={<Link to="/dashboard/etudiant/stages-emplois/nouveau" className="studenthub-primary-button compact">Ajouter</Link>} />
      <section className="studenthub-panel">
        <div className="studenthub-search">
          <Icon name="search" />
          <input className="studenthub-input with-icon" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une offre..." />
        </div>
      </section>
      <section className="studenthub-grid studenthub-grid-2">
        {items.map((item) => (
          <JobCard key={item.id} item={item} Icon={Icon} currentUserId={currentUserId} onApply={(jobId) => { actions.applyToJob(jobId); setToast("Candidature enregistree."); }} onDelete={(jobId) => { actions.deleteJob(jobId); setToast("Offre supprimee."); }} />
        ))}
      </section>
    </div>
  );
}

function JobsComposerView({ Icon, actions, setToast }) {
  const [form, setForm] = useState({ title: "", company: "", description: "", location: "", salary: "" });

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Nouvelle offre" subtitle="Publiez une offre de stage ou d'emploi" Icon={Icon} icon="briefcase" backTo="/dashboard/etudiant/stages-emplois" />
      <form
        className="studenthub-form-card"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createJob(form);
            setToast("Offre ajoutee.");
            setForm({ title: "", company: "", description: "", location: "", salary: "" });
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <FormSection title="Creer une offre">
          <FormField label="Titre">
            <input className="studenthub-input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
          </FormField>
          <FormField label="Entreprise">
            <input className="studenthub-input" value={form.company} onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))} />
          </FormField>
          <FormField label="Localisation">
            <input className="studenthub-input" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
          </FormField>
          <FormField label="Salaire">
            <input className="studenthub-input" value={form.salary} onChange={(event) => setForm((current) => ({ ...current, salary: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Publier</button>
        </div>
      </form>
    </div>
  );
}

function NewsFeedView({
  Icon,
  community,
  actions,
  currentUserId,
  setToast,
  kind = "actualites",
  title = "Actualites",
  subtitle = "Publication, likes, commentaires, partage et affichage dynamique",
  baseRoute = "/dashboard/etudiant",
  createRoute = "/dashboard/etudiant/actualites/nouveau",
  openRouteBase = "/dashboard/etudiant/actualites",
}) {
  const navigate = useNavigate();
  const items = community.contents.filter((item) => item.kind === kind);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title={title} subtitle={subtitle} Icon={Icon} icon="news" backTo={baseRoute} action={createRoute ? <Link to={createRoute} className="studenthub-primary-button compact">Ajouter</Link> : null} />
      <section className="studenthub-grid studenthub-grid-2">
        {items.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            Icon={Icon}
            currentUserId={currentUserId}
            onLike={actions.toggleContentLike}
            onDelete={(contentId) => {
              if (window.confirm("Voulez-vous vraiment supprimer cette actualité ?")) {
                actions.deleteContent(contentId);
                setToast("Publication supprimee.");
              }
            }}
            onOpen={(slug) => navigate(`${openRouteBase}/${slug}`)}
          />
        ))}
      </section>
    </div>
  );
}

function NewsComposerView({
  Icon,
  actions,
  setToast,
  kind = "actualites",
  title = "Nouvelle actualite",
  subtitle = "Creez une actualite avec image de couverture",
  baseRoute = "/dashboard/etudiant/actualites",
}) {
  const [form, setForm] = useState({ title: "", description: "", category: "COMMUNAUTE", cover: "" });
  const [isReadingImage, setIsReadingImage] = useState(false);

  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title={title} subtitle={subtitle} Icon={Icon} icon="news" backTo={baseRoute} />
      <form
        className="studenthub-form-card"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createContent({ ...form, kind });
            setToast("Contenu publie.");
            setForm({ title: "", description: "", category: "COMMUNAUTE", cover: "" });
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <FormSection title="Publier un contenu">
          <FormField label="Titre">
            <input className="studenthub-input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
          <FormField label="Categorie">
            <input className="studenthub-input" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} />
          </FormField>
          <FormField label="Image couverture">
            <input
              className="studenthub-input"
              type="file"
              accept="image/*"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setIsReadingImage(true);
                try {
                  const cover = await readFileAsDataUrl(file);
                  setForm((current) => ({ ...current, cover }));
                } catch (error) {
                  setToast(error.message);
                } finally {
                  setIsReadingImage(false);
                  event.target.value = "";
                }
              }}
            />
            <small className="studenthub-field-hint">Choisissez une photo depuis vos fichiers ou la galerie.</small>
            {form.cover ? (
              <div className="studenthub-upload-preview">
                <img src={form.cover} alt="Apercu de la couverture" className="studenthub-card-media" />
                <button type="button" className="studenthub-ghost-action" onClick={() => setForm((current) => ({ ...current, cover: "" }))}>
                  Retirer l'image
                </button>
              </div>
            ) : null}
            {isReadingImage ? <small className="studenthub-field-hint">Chargement de l'image...</small> : null}
          </FormField>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Publier</button>
        </div>
      </form>
    </div>
  );
}

function NewsDetailView({ Icon, community, actions, slug, baseRoute = "/dashboard/etudiant/actualites" }) {
  const item = community.contents.find((entry) => entry.slug === slug);
  const [draft, setDraft] = useState("");
  const navigate = useNavigate();
  if (!item) return null;

  return (
    <div className="studentv2-page-content">
      <div className="studenthub-detail-shell">
        <Link to={baseRoute} className="studenthub-back-link">
          <Icon name="arrowLeft" />
          <span>Retour</span>
        </Link>
        {item.cover ? <img src={item.cover} alt={item.title} className="studenthub-detail-cover" /> : null}
        <div className="studenthub-detail-body">
          <div className="studenthub-author-row spaced">
            <div className="studenthub-author-row">
              <div className="studenthub-mini-avatar">{item.author?.charAt(0) || "A"}</div>
              <div>
                <strong>{item.author}</strong>
                <span>{item.dateLabel}</span>
              </div>
            </div>
            <span className="studenthub-badge institutional">{item.category}</span>
          </div>
          <h1 className="studenthub-detail-title">{item.title}</h1>
          <p className="studenthub-detail-copy">{item.description}</p>
          <div className="studenthub-interactions">
            <button type="button" className="studenthub-ghost-action" onClick={() => actions.toggleContentLike(item.id)}>
              <Icon name="heart" /> {item.likes.length}
            </button>
            <span><Icon name="comment" /> {item.comments.length}</span>
            <button
                type="button"
                className="studenthub-danger-button inline"
                onClick={() => {
                  if (window.confirm("Voulez-vous vraiment supprimer cette actualité ?")) {
                    actions.deleteContent(item.id);
                    navigate(baseRoute);
                  }
                }}
              >
                Supprimer
              </button>
          </div>
          <CommentsBlock
            items={item.comments}
            draft={draft}
            onDraftChange={setDraft}
            onSubmit={() => {
              actions.addContentComment(item.id, draft);
              setDraft("");
            }}
            Icon={Icon}
          />
        </div>
      </div>
    </div>
  );
}

function MessagesHubView({ Icon, community, actions, baseRoute = "/dashboard/etudiant", subtitle = "Recherchez un etudiant ou un enseignant, ouvrez la discussion puis envoyez votre message." }) {
  return (
    <div className="studentv2-page-content">
      <section className="studenthub-panel studenthub-messaging-header">
        <div className="studenthub-messaging-header-copy">
          <div className="studenthub-messaging-kicker">UPM Connect</div>
          <h1>Messagerie</h1>
          <p>{subtitle}</p>
        </div>
      </section>
      <MessagesPanel conversations={community.conversations} directoryContacts={community.directoryContacts || []} currentUserId={community.currentUserId} Icon={Icon} actions={actions} />
    </div>
  );
}

function GroupsView({ Icon, community, actions, setToast, baseRoute = "/dashboard/etudiant", createRoute = "/dashboard/etudiant/groupes/nouveau" }) {
  const groups = community.conversations.filter((item) => item.type === "group");
  return (
    <div className="studentv2-page-content">
      <StudentPageHeader title="Groupes" subtitle="Groupes dynamiques lies a la messagerie" Icon={Icon} icon="users" backTo={baseRoute} action={<Link to={createRoute} className="studenthub-primary-button compact">Nouveau groupe</Link>} />
      <section className="studenthub-stack">
        {groups.map((item) => (
          <article key={item.id} className="studenthub-card studenthub-publication-card">
            <div className="studenthub-card-icon">
              <Icon name="users" />
            </div>
            <div>
              <h3>{item.name}</h3>
              <strong className="studenthub-subhead">{item.members.length} membre(s)</strong>
              <p>{item.description || "Groupe de discussion et de coordination."}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function NewGroupView({ Icon, actions, setToast, baseRoute = "/dashboard/etudiant/groupes" }) {
  const [form, setForm] = useState({ name: "", description: "", image: "", members: ["Imane El Fassi", "Youssef Ait Taleb"] });
  const [selectedMembers, setSelectedMembers] = useState([]);
  const availableMembers = ["Imane El Fassi", "Youssef Ait Taleb", "Salma Bennani", "Mehdi El Alaoui", "Oumaima Idrissi", "Hamza Lahlou"];

  return (
    <div className="studentv2-page-content">
      <div className="studenthub-group-hero">
        <Link to={baseRoute} className="studenthub-back-link light">
          <Icon name="arrowLeft" />
          <span>Retour</span>
        </Link>
        <div className="studenthub-group-hero-copy">
          <h1>Nouveau groupe</h1>
          <p>Creation d'un groupe connecte a la messagerie existante</p>
        </div>
      </div>

      <form
        className="studenthub-form-card floating"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            actions.createGroup({ name: form.name, description: form.description, image: form.image, members: selectedMembers });
            setToast("Groupe cree.");
            setForm({ name: "", description: "", image: "", members: [] });
            setSelectedMembers([]);
          } catch (error) {
            setToast(error.message);
          }
        }}
      >
        <div className="studenthub-group-cover-upload">
          <div className="studenthub-group-avatar">
            <Icon name="image" />
          </div>
          <input className="studenthub-input" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} placeholder="Lien image du groupe" />
        </div>
        <FormSection title="Informations">
          <FormField label="Nom du groupe">
            <input className="studenthub-input" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </FormField>
          <FormField label="Description">
            <textarea className="studenthub-input studenthub-textarea" rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </FormField>
        </FormSection>
        <FormSection title="Liste amis">
          <div className="studenthub-checkbox-list">
            {availableMembers.map((friend) => (
              <label key={friend} className="studenthub-checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedMembers.includes(friend)}
                  onChange={(event) => setSelectedMembers((current) => event.target.checked ? [...current, friend] : current.filter((item) => item !== friend))}
                />
                <span>{friend}</span>
              </label>
            ))}
          </div>
        </FormSection>
        <div className="studenthub-form-actions">
          <button type="submit" className="studenthub-primary-button">Creer</button>
        </div>
      </form>
    </div>
  );
}

function ProfileEnhancedView({ Icon, session, data, onLogout, hideAboutSection = false }) {
  const fullName = session?.displayName || "Etudiant";
  const info = data.profile || {};
  const quickLinks = [
    { title: "Emploi du temps", subtitle: "Voir mon planning", icon: "calendar", route: "/dashboard/etudiant/emploi-du-temps" },
    { title: "Cours", subtitle: "Acceder aux supports", icon: "bookOpen", route: "/dashboard/etudiant/cours" },
    { title: "Notes", subtitle: "Consulter mes notes", icon: "grades", route: "/dashboard/etudiant/notes" },
  ];
  const registeredAt = session?.createdAt || info.createdAt;
  const registeredLabel = registeredAt
    ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(registeredAt))
    : "Non renseignee";
  return (
    <div className="studentv2-page-content">
      <div className="studenthub-profile-hero studenthub-teacher-profile-dashboard-hero">
        <div className="studenthub-teacher-profile-hero-main">
          <div className="studenthub-profile-avatar studenthub-teacher-profile-dashboard-avatar">
            {fullName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div className="studenthub-teacher-profile-dashboard-copy">
            <h1>{fullName}</h1>
            <p>{info.filiere || "Filiere non renseignee"}</p>
          </div>
        </div>
      </div>

      <section className="studenthub-teacher-profile-grid">
        <article className="studenthub-card studenthub-teacher-profile-panel">
          <div className="studenthub-teacher-profile-panel-head">
            <div className="studenthub-section-title">Informations personnelles</div>
          </div>
          <div className="studenthub-teacher-profile-table">
            <div><span>Prenom</span><strong>{info.firstName || "Non renseigne"}</strong></div>
            <div><span>Nom</span><strong>{info.lastName || "Non renseigne"}</strong></div>
            <div><span>Filiere</span><strong>{info.filiere || "Non renseignee"}</strong></div>
            <div><span>Niveau</span><strong>{info.niveau || "Non renseigne"}</strong></div>
            <div><span>Matricule</span><strong>{info.matricule || "Non renseigne"}</strong></div>
            <div><span>Date d'inscription</span><strong>{registeredLabel}</strong></div>
          </div>
        </article>

        {!hideAboutSection ? (
          <article className="studenthub-card studenthub-teacher-profile-panel">
            <div className="studenthub-teacher-profile-about-head">
              <div>
                <div className="studenthub-section-title">A propos</div>
                <p className="studenthub-teacher-profile-about-kicker">{`${info.niveau || "Niveau"} - ${info.filiere || "Filiere"}`}</p>
              </div>
              <img src="https://static.vecteezy.com/system/resources/previews/047/661/649/large_2x/realistic-office-moments-illustration-concepts-vector.jpg" alt="Illustration etudiant" className="studenthub-teacher-profile-about-art" />
            </div>
            <p className="studenthub-teacher-profile-about-text">
              Etudiant implique dans la vie universitaire, attentif aux cours, aux projets collaboratifs et aux opportunites de progression durant l'annee academique.
            </p>
            <div className="studenthub-teacher-profile-shortcuts">
              <div className="studenthub-section-title">Raccourcis rapides</div>
              <div className="studenthub-teacher-profile-shortcut-grid">
                {quickLinks.map((item) => (
                  <Link key={item.title} to={item.route} className="studenthub-teacher-profile-shortcut">
                    <span className="studenthub-teacher-profile-shortcut-icon">
                      <Icon name={item.icon} />
                    </span>
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                  </Link>
                ))}
              </div>
            </div>
          </article>
        ) : null}
      </section>

      <div className="studenthub-form-actions align-left">
        <button type="button" className="studenthub-danger-button" onClick={onLogout}>Se deconnecter</button>
      </div>
    </div>
  );
}

export {
  AnnouncementsView,
  AnnouncementComposerView,
  LostFoundView,
  LostFoundComposerView,
  PollsView,
  PollComposerView,
  JobsView,
  JobsComposerView,
  NewsFeedView,
  NewsComposerView,
  NewsDetailView,
  MessagesHubView,
  GroupsView,
  NewGroupView,
  ProfileEnhancedView,
  CovoiturageView,
  CovoiturageComposerView,
  NetworkContentDisabledView,
};
