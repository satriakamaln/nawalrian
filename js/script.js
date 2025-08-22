document.addEventListener("DOMContentLoaded", function () {
    const musikTema = document.getElementById("musik-tema");
    const audioPopup = document.getElementById("audioPermissionPopup");
    const izinkanBtn = document.getElementById("izinkanAudioBtn");

    izinkanBtn.addEventListener("click", () => {
        // Fake audio context untuk memancing izin audio iOS
        const audioCtx = new (window.AudioContext ||
            window.webkitAudioContext)();
        const dummy = audioCtx.createOscillator();
        dummy.connect(audioCtx.destination);
        dummy.start(0);
        dummy.stop(0);

        audioPopup.style.display = "none";

        // Setelah izin berhasil, aktifkan fitur tiupan
        initBlowToOpen();
    });

    // initBlowToOpen(); panggil fungsi tiup

    //resize viewport di hp
    function setFullHeight() {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty("--vh", `${vh}px`);
    }

    window.addEventListener("load", setFullHeight);
    window.addEventListener("resize", setFullHeight);

    //nama tamu undangan
    const params = new URLSearchParams(window.location.search);
    let nama = params.get("to");

    if (nama) {
        nama = decodeURIComponent(nama.replace(/\+/g, " "));
        document.getElementById("namaTamu").innerText =
            "Hai " + kapitalisasi(nama);
    }

    function kapitalisasi(str) {
        return str
            .split(" ")
            .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
            .join(" ");
    }

    //halaman buka undangan
    const pembuka = document.getElementById("pembuka");
    const kabutPage = document.getElementById("kabutPage");

    const subPembuka = document.getElementById("subPembuka");
    const pesawatPembuka = document.getElementById("pesawatPembuka");
    const pesawatSubPembuka = document.getElementById("pesawatSubPembuka");
    const bgPembuka = document.getElementById("bg-pembuka");
    let kabutAktif = false;

    //animasi angin
    async function initBlowToOpen() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            document.getElementById("mic-error-msg").style.display = "none";
            document.getElementById("buka-undangan").style.display = "none";
            document.getElementById("petunjuk").style.display = "block";

            const audioContext = new (window.AudioContext ||
                window.webkitAudioContext)();
            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            const dataArray = new Uint8Array(analyser.fftSize);
            source.connect(analyser);

            function checkVolume() {
                analyser.getByteTimeDomainData(dataArray);

                // Hitung volume rata-rata
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    const deviation = dataArray[i] - 128;
                    sum += deviation * deviation;
                }

                const volume = Math.sqrt(sum / dataArray.length);

                // Ambang volume tiupan (coba antara 15-30, tergantung HP)
                if (volume > 20) {
                    const anginImg = document.getElementById("anginEffect");

                    // Reset animasi (agar bisa di-trigger ulang)
                    anginImg.style.transition = "none";
                    anginImg.style.transform = "translateY(0)";
                    anginImg.style.opacity = "0";

                    void anginImg.offsetWidth; // force reflow

                    // Jalankan animasi
                    anginImg.style.transition =
                        "transform 1.5s ease, opacity 0.8s ease";
                    anginImg.style.opacity = ".5";
                    anginImg.style.transform = "translateY(-110px)";

                    // Hilangkan kembali setelah selesai
                    setTimeout(() => {
                        anginImg.style.opacity = "0";
                    }, 1000);

                    // Jalankan bukaUndangan & stop mic
                    bukaUndangan();
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                requestAnimationFrame(checkVolume);
            }

            checkVolume();
        } catch (err) {
            console.error("Gagal akses mic:", err);
            document.getElementById("buka-undangan").style.display = "block";
            document.getElementById("mic-error-msg").style.display = "block";
            document.getElementById("petunjuk").style.display = "none";
        }
    }

    function bukaUndangan() {
        musikTema.play();
        pesawatPembuka.classList.add("terbang");
        // Fade-out petunjuk dan tombol
        const judulUndangan = document.querySelector(".judulUndangan");
        const petunjuk = document.getElementById("petunjuk");
        const tombol = document.getElementById("buka-undangan");
        const micErr = document.getElementById("mic-error-msg");

        bgPembuka.style.transform = "translateY(70vh)";

        judulUndangan.style.opacity = "0";
        petunjuk.style.opacity = "0";
        tombol.style.opacity = "0";
        micErr.style.opacity = "0";

        setTimeout(() => {
            petunjuk.style.display = "none";
            tombol.style.display = "none";
        }, 500); // Setelah animasi fade out selesai

        setTimeout(() => {
            pembuka.style.opacity = "0";
            pembuka.style.transition = "opacity 0.7s ease";

            setTimeout(() => {
                pembuka.style.display = "none";

                // Tampilkan subPembuka
                subPembuka.style.display = "block";
                subPembuka.style.opacity = "0";
                subPembuka.style.transition = "opacity 0.8s ease-in-out";
                subPembuka.classList.add("show");
                pesawatSubPembuka.classList.add("terbang");

                const bgSubPembuka = document.getElementById("bg-SubPembuka");
                bgSubPembuka.classList.add("gerakTurun");

                requestAnimationFrame(() => {
                    subPembuka.style.opacity = "1";

                    setTimeout(() => {
                        subPembuka.style.opacity = "0";
                        setTimeout(() => {
                            subPembuka.style.display = "none";
                            kabutPage.classList.add("show");
                            kabutAktif = true;
                        }, 1000);
                    }, 6000);
                });
            }, 700);
        }, 5000);
    }

    // Optional fallback untuk pengguna yang tidak bisa tiup
    document.getElementById("buka-undangan").addEventListener("click", () => {
        bukaUndangan();
    });

    //halaman kabut
    const awan = document.getElementById("awan");
    const awan2 = document.getElementById("awan2");
    const awan3 = document.getElementById("awan3");
    const awan4 = document.getElementById("awan4");
    const pesawatAwan = document.getElementById("pesawatAwan");
    const jejakPesawat = document.getElementById("jejakPesawat");
    const swipeIcon = document.querySelector(".swipeIcon");

    let gestureStep = 0;

    // Fungsi untuk menggeser awan satu per satu
    function triggerGeserStep() {
        gestureStep++;

        if (gestureStep === 1) {
            awan.classList.add("geser");
            swipeIcon.style.opacity = "0";
            swipeIcon.style.transition = "opacity 1s ease";
            swipeIcon.style.display = "none";
        } else if (gestureStep === 2) {
            awan2.classList.add("geser2");
        } else if (gestureStep === 3) {
            awan3.classList.add("geser3");
        } else if (gestureStep === 4) {
            awan4.classList.add("geser4");
            pesawatAwan.classList.add("masuk");
            jejakPesawat.classList.add("masuk");

            const judul2 = document.getElementById("judul2");
            const kabutInfo = document.querySelector(".kabutInfo");
            if (kabutInfo) {
                kabutInfo.style.opacity = "0";
                kabutInfo.style.transition = "opacity 2s ease";
                judul2.style.opacity = "0";
                judul2.style.transition = "opacity 2s ease";
                setTimeout(() => (kabutInfo.style.display = "none"), 500);
            }

            // Tambahkan delay sebelum pesawat terbang
            setTimeout(() => {
                pesawatAwan.classList.add("terbang");
                jejakPesawat.classList.add("terbang");

                // Setelah pesawat terbang, transisi ke subKabut
                setTimeout(() => {
                    kabutPage.style.opacity = "0";
                    kabutPage.style.transition = "opacity 0.7s ease";

                    setTimeout(() => {
                        kabutPage.style.display = "none";

                        // Tampilkan subKabut
                        const subKabut = document.getElementById("subKabut");
                        subKabut.style.display = "block";
                        subKabut.style.opacity = "0";
                        subKabut.classList.add("show");

                        const bgSubKabut =
                            document.getElementById("bg-SubKabut");
                        bgSubKabut.classList.add("gerakTurun");

                        const pesawatSubKabut =
                            document.getElementById("pesawatSubKabut");
                        pesawatSubKabut.classList.add("terbang");

                        requestAnimationFrame(() => {
                            subKabut.style.opacity = "1";

                            // ⏱ Setelah 3 detik, fade-out dan lanjut ke bintangPage

                            setTimeout(() => {
                                subKabut.style.opacity = "0";
                                subKabut.style.transition = "opacity 1s ease";

                                const bintangPage =
                                    document.getElementById("bintangPage");

                                setTimeout(() => {
                                    subKabut.style.display = "none";
                                    bintangPage.style.display = "block";
                                    bintangPage.style.opacity = "0";

                                    setTimeout(() => {
                                        bintangPage.style.transition =
                                            "opacity 1s ease";
                                        bintangPage.style.opacity = "1";

                                        const bgBintang =
                                            document.getElementById(
                                                "bg-bintang"
                                            );
                                        bgBintang.classList.add("gerakSamping");

                                        bintangAktif = true;

                                        const pesawatBintang =
                                            document.getElementById(
                                                "pesawatBintang"
                                            );
                                        pesawatBintang.classList.add("terbang");

                                        requestAnimationFrame(() => {
                                            resizeCanvas();
                                        });
                                    }, 100);
                                }, 1000); // waktu fade-out subKabut
                            }, 6000); // waktu tampil subKabut
                        });
                    }, 700);
                }, 4000); // waktu animasi pesawat terbang sebelum subKabut
            }, 6000); // JEDA setelah pesawat diam baru mulai terbang
        }

        // Jika lebih dari 4 gesture, abaikan
        if (gestureStep > 4) gestureStep = 4;
    }

    // Mobile: swipe dari arah mana saja
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    const awanElems = [awan, awan2, awan3, awan4];

    awanElems.forEach((awanElem) => {
        awanElem.addEventListener("touchstart", function (e) {
            if (!kabutAktif) return;
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        });

        awanElem.addEventListener("touchend", function (e) {
            if (!kabutAktif) return;
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;

            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            if (Math.abs(diffX) > 50 || Math.abs(diffY) > 50) {
                triggerGeserStep();
            }
        });
    });

    // Desktop: drag dari arah mana saja
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragEndX = 0;
    let dragEndY = 0;

    awanElems.forEach((awanElem) => {
        awanElem.addEventListener("mousedown", function (e) {
            if (!kabutAktif) return;
            isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
        });

        awanElem.addEventListener("mouseup", function (e) {
            if (!kabutAktif || !isDragging) return;
            isDragging = false;
            dragEndX = e.clientX;
            dragEndY = e.clientY;

            const diffX = dragEndX - dragStartX;
            const diffY = dragEndY - dragStartY;

            if (Math.abs(diffX) > 50 || Math.abs(diffY) > 50) {
                triggerGeserStep();
            }
        });
    });

    // fungsi halaman bintang
    // ======== FIXED SCRIPT UNTUK GARIS SESUAI BINTANG ======= //
    const bintangInfo = document.querySelector(".bintangInfo");
    const bintangInfo2 = document.querySelector(".bintangInfo2");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
        const scale = window.devicePixelRatio || 1;
        canvas.width = canvas.offsetWidth * scale;
        canvas.height = canvas.offsetHeight * scale;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", () => {
        resizeCanvas();
        drawStaticCurves();
    });

    const bintangIDs = ["b1", "b2", "b3", "b4", "b5"];
    const drawnCurves = [];
    const curvedMap = {
        "b1-b2": -150,
        "b2-b3": -150,
        "b5-b1": 50
    };

    function drawStaticCurves() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let c of drawnCurves) {
            ctx.beginPath();
            ctx.moveTo(c.x0, c.y0);
            if (c.curved) {
                for (let t = 0; t <= 1; t += 0.02) {
                    const x =
                        (1 - t) ** 2 * c.x0 +
                        2 * (1 - t) * t * c.cx +
                        t ** 2 * c.x2;
                    const y =
                        (1 - t) ** 2 * c.y0 +
                        2 * (1 - t) * t * c.cy +
                        t ** 2 * c.y2;
                    ctx.lineTo(x, y);
                }
            } else {
                ctx.lineTo(c.x2, c.y2);
            }
            ctx.strokeStyle = "#fcd34d";
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    function animateConnection(fromId, toId, x0, y0, x2, y2) {
        const key = `${fromId}-${toId}`;
        const curveOffset = curvedMap[key];
        const isCurved = curveOffset !== undefined;

        let cx, cy;
        if (isCurved) {
            cx = (x0 + x2) / 2;
            cy = (y0 + y2) / 2 + curveOffset;
        }

        let progress = 0;
        const steps = 60;

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawStaticCurves();

            ctx.beginPath();
            ctx.moveTo(x0, y0);

            if (isCurved) {
                const maxT = progress / steps;
                for (let t = 0; t <= maxT; t += 0.02) {
                    const x =
                        (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x2;
                    const y =
                        (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y2;
                    ctx.lineTo(x, y);
                }
            } else {
                const x = x0 + (x2 - x0) * (progress / steps);
                const y = y0 + (y2 - y0) * (progress / steps);
                ctx.lineTo(x, y);
            }

            ctx.strokeStyle = "#fcd34d";
            ctx.lineWidth = 2;
            ctx.stroke();

            progress++;
            if (progress <= steps) {
                requestAnimationFrame(draw);
            } else {
                if (isCurved) {
                    drawnCurves.push({ x0, y0, cx, cy, x2, y2, curved: true });
                } else {
                    drawnCurves.push({ x0, y0, x2, y2, curved: false });
                }
            }
        }

        requestAnimationFrame(draw);
    }

    let clickedStars = new Set();

    bintangIDs.forEach((id, i) => {
        const bintang = document.getElementById(id);
        bintang.addEventListener("click", () => {
            if (clickedStars.has(id)) return;

            bintang.classList.add("clicked");
            clickedStars.add(id);

            const nextIndex = (i + 1) % bintangIDs.length;
            const nextId = bintangIDs[nextIndex];
            const next = document.getElementById(nextId);

            const x0 = bintang.offsetLeft + bintang.offsetWidth / 2;
            const y0 = bintang.offsetTop + bintang.offsetHeight / 2;
            const x2 = next.offsetLeft + next.offsetWidth / 2;
            const y2 = next.offsetTop + next.offsetHeight / 2;

            animateConnection(id, nextId, x0, y0, x2, y2);

            if (clickedStars.size === 1) {
                const tapIcon = document.querySelector(".tapIcon");
                tapIcon.style.opacity = "0";
                tapIcon.style.transition = "opacity 1s ease";
                tapIcon.style.display = "none";
            }

            if (clickedStars.size === bintangIDs.length) {
                // Tampilkan loveline setelah delay
                setTimeout(() => {
                    const loveline = document.getElementById("loveline");
                    const pesawatBintang =
                        document.getElementById("pesawatBintang");
                    const pesawatSubBintang =
                        document.getElementById("pesawatSubBintang");
                    const judul3 = document.getElementById("judul3");

                    // Sembunyikan info
                    bintangInfo.style.display = "none";
                    bintangInfo.style.transition = "opacity 2s ease";
                    bintangInfo2.style.display = "none";
                    bintangInfo2.style.transition = "opacity 2s ease";
                    judul3.style.opacity = "0";
                    judul3.style.transition = "opacity 2s ease";

                    // Tampilkan garis cinta
                    loveline.classList.add("visible");

                    // Tambahkan animasi terbang ke pesawat di bintangPage
                    pesawatBintang.classList.add("terbang");

                    // Tunggu 3 detik setelah pesawat terbang
                    setTimeout(() => {
                        // Fade out halaman bintang
                        bintangPage.style.opacity = "0";
                        bintangPage.style.transition = "opacity 1s ease";

                        // Setelah fade out selesai
                        setTimeout(() => {
                            bintangPage.style.display = "none";

                            // Tampilkan halaman subBintang
                            const subBintang =
                                document.getElementById("subBintang");
                            subBintang.style.display = "block";

                            setTimeout(() => {
                                subBintang.classList.add("show");

                                const bgSubBintang =
                                    document.getElementById("bg-SubBintang");
                                bgSubBintang.classList.add("gerakTurun");

                                // Aktifkan pesawat di halaman subBintang
                                pesawatSubBintang.classList.add("terbang");

                                setTimeout(() => {
                                    // Fade-out subBintang
                                    subBintang.style.opacity = "0";
                                    subBintang.style.transition =
                                        "opacity 1s ease";

                                    setTimeout(() => {
                                        subBintang.style.display = "none";

                                        // Tampilkan lokasiPage
                                        const lokasiPage =
                                            document.getElementById(
                                                "lokasiPage"
                                            );
                                        lokasiPage.style.visibility = "visible";
                                        lokasiPage.style.opacity = "0"; // mulai transparan
                                        lokasiPage.style.transition =
                                            "opacity 1s ease";

                                        // Pesawat Lokasi
                                        requestAnimationFrame(() => {
                                            lokasiPage.style.opacity = "1";

                                            // Tampilkan textTitle setelah 1 detik
                                            setTimeout(() => {
                                                const textTitle =
                                                    document.querySelector(
                                                        ".textTitle"
                                                    );
                                                if (textTitle)
                                                    textTitle.style.opacity =
                                                        "1";

                                                // Setelah 1 detik lagi, tampilkan textLokasi
                                                setTimeout(() => {
                                                    const textLokasi =
                                                        document.querySelector(
                                                            ".textLokasi"
                                                        );
                                                    if (textLokasi)
                                                        textLokasi.style.opacity =
                                                            "1";

                                                    // Setelah 1 detik lagi, tampilkan tombol
                                                    setTimeout(() => {
                                                        const btnKehadiran =
                                                            document.getElementById(
                                                                "kehadiranBtn"
                                                            );
                                                        if (btnKehadiran)
                                                            btnKehadiran.style.opacity =
                                                                "1";
                                                    }, 1000);
                                                }, 1000);
                                            }, 2000);
                                        });
                                    }, 700); // waktu fade-out subBintang
                                }, 6000); // waktu tampil subBintang
                            }, 500); // jeda agar transisi show aktif
                        }, 700); // setelah opacity 0
                    }, 5000); // jeda setelah pesawatBintang terbang
                }, 1500); // jeda awal setelah semua bintang diklik
            }
        });
    });

    //lokasi page
    const kehadiranBtn = document.getElementById("kehadiranBtn");
    const pesawatLokasi = document.getElementById("pesawatLokasi");
    const textTitle = document.querySelector(".textTitle");
    const textLokasi = document.querySelector(".textLokasi");
    const btnKehadiran = document.getElementById("kehadiranBtn");

    kehadiranBtn.addEventListener("click", () => {
        pesawatLokasi.classList.add("terbang");

        textTitle.style.opacity = "0";
        textLokasi.style.opacity = "0";
        btnKehadiran.style.opacity = "0";

        setTimeout(() => {
            lokasiPage.style.opacity = "0";
            lokasiPage.style.transition = "opacity 0.8s ease-in-out";

            setTimeout(() => {
                lokasiPage.style.display = "none";

                const konfirmasiPage =
                    document.getElementById("konfirmasiPage");
                konfirmasiPage.style.display = "flex"; // tampilkan dulu
                requestAnimationFrame(() => {
                    konfirmasiPage.classList.add("show"); // lalu fade-in
                    const formFrame = document.querySelector(".formFrame");
                    formFrame.style.display = "flex";
                });
            }, 1000); // setelah fade-out selesai
        }, 3500); // tunggu pesawat & teks hilang
    });

    const jumlahRekanSelect = document.getElementById("jumlahRekan");
    const inputRekanWrapper = document.getElementById("inputRekanWrapper");

    jumlahRekanSelect.addEventListener("change", () => {
        const jumlah = parseInt(jumlahRekanSelect.value, 10);
        inputRekanWrapper.innerHTML = ""; // Hapus input sebelumnya

        for (let i = 1; i <= jumlah; i++) {
            const input = document.createElement("input");
            input.type = "text";
            input.name = `rekan${i}`; // Berbeda-beda: rekan1, rekan2, dst
            input.placeholder = `Nama bersamamu ${i}`;
            input.required = true;
            inputRekanWrapper.appendChild(input);
        }
    });

    const form_konfirmasi = document.getElementById("form-konfirmasi");
    const formFrame = document.querySelector(".formFrame");
    const form_message = document.getElementById("form_message");
    form_message.style.textAlign = "center";

    const sendEmail = (e) => {
        e.preventDefault();

        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.5";
        submitBtn.innerText = "Mengirim...";

        //serviceID - templateID - #form - public key
        emailjs
            .sendForm(
                "service_91tg40w",
                "template_6gk3ivo",
                "#form-konfirmasi",
                "HeGDb3cDZds8YqCGE"
            )
            .then(
                () => {
                    form_message.textContent = "Konfirmasi terkirim ✔";

                    setTimeout(() => {
                        form_message.textContent = "";
                        form_konfirmasi.reset();
                        submitBtn.innerText = "Kirim";

                        submitBtn.disabled = false;
                        submitBtn.style.opacity = "1";

                        setTimeout(() => {
                            pesawatKonfirmasi.classList.add("terbang");

                            formFrame.style.opacity = "0";
                            formFrame.style.transition =
                                "opacity 0.8s ease-in-out";

                            setTimeout(() => {
                                formFrame.style.display = "none";

                                const cardKonfirmasi =
                                    document.getElementById("cardKonfirmasi");
                                cardKonfirmasi.style.display = "block";
                                cardKonfirmasi.style.opacity = "0";
                                cardKonfirmasi.style.transition =
                                    "opacity 0.8s ease-in-out";

                                // Paksa browser render dulu sebelum transisi
                                requestAnimationFrame(() => {
                                    requestAnimationFrame(() => {
                                        cardKonfirmasi.style.opacity = "1"; // lalu fade-in
                                    });
                                });
                            }, 3500);
                        }, 1000);
                    }, 5000);
                },
                () => {
                    form_message.textContent =
                        "Konfirmasi gagal (service error) ✖";

                    setTimeout(() => {
                        form_message.textContent = "";
                        form_konfirmasi.reset();
                        submitBtn.innerText = "Kirim";

                        submitBtn.disabled = false;
                        submitBtn.style.opacity = "1";
                    }, 5000);
                }
            );
    };

    form_konfirmasi.addEventListener("submit", sendEmail);
}); //end document.listerner
