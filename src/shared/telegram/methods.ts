import type {
  ChatMemberStatus,
  InlineKeyboardMarkup,
  Message,
  MessageEntity,
  Update,
  UpdateType,
  User,
} from "./objects.ts";

type ChatId = number | string;
type ReplyMarkup = InlineKeyboardMarkup;

type Caption = {
  caption?: string;
  parse_mode?: "HTML" | "MarkdownV2";
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
};

type Delivery = {
  message_thread_id?: number;
  disable_notification?: boolean;
  protect_content?: boolean;
  reply_markup?: ReplyMarkup;
};

export type SendWidget = Caption &
  Delivery & {
    chat_id: ChatId;
    html: string; // ≤ 32768 bytes, ≤ 4096 bytes after zlib level 9
    width?: number;
    height?: number;
    public_data?: string; // ≤ 1024 bytes
    chat_data?: string; // ≤ 1024 bytes
    allow_queries?: boolean;
    is_shared?: boolean;
  };

export type SendSharedWidget = Caption & Delivery & { chat_id: ChatId; widget_id: string; chat_data?: string };

type MessageTarget = { chat_id: ChatId; message_id: number } | { inline_message_id: string };

// The bot's profile per language: an omitted language_code is the default for every language without its own,
// and an empty text clears the language's own, so the default shows.
type Language = { language_code?: string };
export type BotCommand = { command: string; description: string };

// [params, result] per method. Every method Coinbeat calls is here, so a typo fails typecheck.
export type Methods = {
  getMe: [Record<string, never>, User];
  getUpdates: [
    { offset?: number; limit?: number; timeout?: number; allowed_updates?: readonly UpdateType[] },
    Update[],
  ];
  deleteWebhook: [{ drop_pending_updates?: boolean }, true];
  setWebhook: [{ url: string; secret_token?: string; allowed_updates?: readonly UpdateType[] }, true];
  sendMessage: [
    Delivery & {
      chat_id: ChatId;
      text: string;
      parse_mode?: "HTML" | "MarkdownV2";
      link_preview_options?: { is_disabled?: boolean };
    },
    Message,
  ];
  editMessageText: [MessageTarget & { text: string; parse_mode?: "HTML"; reply_markup?: ReplyMarkup }, Message | true];
  getChatMember: [{ chat_id: ChatId; user_id: number }, { status: ChatMemberStatus; user: User }];
  answerCallbackQuery: [{ callback_query_id: string; text?: string; show_alert?: boolean }, true];
  sendWidget: [SendWidget, Message];
  sendSharedWidget: [SendSharedWidget, Message];
  // An empty string clears the data, an omitted field keeps it.
  editMessageWidgetData: [MessageTarget & { public_data?: string; chat_data?: string }, true];
  // At most once per second per widget. cache_time is 5-3600 seconds.
  editSharedWidgetData: [{ widget_id: string; public_data: string; cache_time?: number }, true];
  // Within 15 seconds of the query. data ≤ 1024 bytes.
  answerWidgetQuery: [{ widget_query_id: string; data?: string }, true];
  getMyName: [Language, { name: string }];
  setMyName: [Language & { name: string }, true];
  getMyDescription: [Language, { description: string }];
  setMyDescription: [Language & { description: string }, true];
  getMyShortDescription: [Language, { short_description: string }];
  setMyShortDescription: [Language & { short_description: string }, true];
  getMyCommands: [Language, BotCommand[]];
  setMyCommands: [Language & { commands: readonly BotCommand[] }, true];
  setMyProfilePhoto: [{ photo: { type: "static"; photo: Blob } }, true];
  getUserProfilePhotos: [{ user_id: number; limit?: number }, { total_count: number }];
};

export type Method = keyof Methods;
export type Params<M extends Method> = Methods[M][0];
export type Result<M extends Method> = Methods[M][1];
