import { NextRequest, NextResponse } from "next/server";
import {
  sendMessage,
  getConversation,
  getConversationsForUser,
  markMessagesAsRead,
  deleteMessage,
  editMessage,
  deleteConversation,
} from "@/lib/messages-store";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");
    const username = searchParams.get("username");
    const partner = searchParams.get("partner");

    if (!username) {
      return NextResponse.json(
        { error: "El nombre de usuario es obligatorio" },
        { status: 400 }
      );
    }

    if (action === "conversations") {
      const conversations = await getConversationsForUser(username);
      return NextResponse.json({ conversations });
    }

    if (action === "messages" && partner) {
      const messages = await getConversation(username, partner);
      // Mark messages from partner as read
      await markMessagesAsRead(partner, username);
      return NextResponse.json({ messages });
    }

    if (action === "deleteConversation" && partner) {
      const success = await deleteConversation(username, partner);
      if (!success) {
        return NextResponse.json(
          { error: "No se pudo eliminar la conversación" },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Acción no válida" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromUser, toUser, content } = body;

    if (!fromUser || !toUser || !content) {
      return NextResponse.json(
        { error: "Usuario remitente, destinatario y contenido son obligatorios" },
        { status: 400 }
      );
    }

    if (!content.trim()) {
      return NextResponse.json(
        { error: "El mensaje no puede estar vacío" },
        { status: 400 }
      );
    }

    if (content.trim().length > 2000) {
      return NextResponse.json(
        { error: "El mensaje no puede tener más de 2000 caracteres" },
        { status: 400 }
      );
    }

    const message = await sendMessage(fromUser, toUser, content);

    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { messageId, username, content } = body;

    if (!messageId || !username || !content) {
      return NextResponse.json(
        { error: "ID del mensaje, usuario y contenido son obligatorios" },
        { status: 400 }
      );
    }

    if (!content.trim()) {
      return NextResponse.json(
        { error: "El mensaje no puede estar vacío" },
        { status: 400 }
      );
    }

    const message = await editMessage(messageId, username, content);
    if (!message) {
      return NextResponse.json(
        { error: "No se pudo editar el mensaje. Verifica que sea tu mensaje." },
        { status: 403 }
      );
    }

    return NextResponse.json({ message });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const messageId = searchParams.get("messageId");
    const username = searchParams.get("username");

    if (!messageId || !username) {
      return NextResponse.json(
        { error: "ID del mensaje y usuario son obligatorios" },
        { status: 400 }
      );
    }

    const success = await deleteMessage(messageId, username);
    if (!success) {
      return NextResponse.json(
        { error: "No se pudo eliminar el mensaje. Verifica que sea tu mensaje." },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
