
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);
    };

    image.src = previous;
    message.textContent = "Laatste wijziging ongedaan gemaakt.";
  };

  document.getElementById("avatarClear").onclick = () => {
    if (!confirm("Wil je je volledige tekening wissen?")) return;

    saveUndo();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    message.textContent = "Je tekenblad is leeggemaakt.";
  };

  document.getElementById("avatarSave").onclick = () => {
    try {
      localStorage.setItem(
        "zemalingoCustomAvatar",
        canvas.toDataURL("image/png")
      );

      message.textContent = "Je avatar is opgeslagen! 💚";
    } catch (error) {
      message.textContent = "Opslaan is niet gelukt.";
    }
  };

  document.getElementById("avatarLoad").onclick = () => {
    const saved = localStorage.getItem("zemalingoCustomAvatar");

    if (!saved) {
      message.textContent = "Je hebt nog geen avatar opgeslagen.";
      return;
    }

    saveUndo();

    const image = new Image();

    image.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);
      message.textContent = "Je avatar is geladen!";
    };

    image.src = saved;
  };

  document.getElementById("avatarDownload").onclick = () => {
    const link = document.createElement("a");
    link.download = "mijn-zemalingo-avatar.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
}
