const uploadForm = document.getElementById("upload-form");  
const fileInput = document.getElementById("file-input");
const resultArea = document.getElementById("result-area"); // Artık HTML ile uyumlu
const dropZone = document.querySelector(".dropZone");
const fileNameDisplay = document.querySelector(".file-name");

let currentSelectedFile = null; // Yeni: Seçilen dosyayı tutacak değişken

// Dosya seçme kutusuna tıklandığında gizli input'u tetikle
dropZone.addEventListener("click", () => {
    fileInput.click();
});

// Dosya seçildiğinde, dosya adını kutuda göster
fileInput.addEventListener("change", () => {
    if (fileInput.files.length > 0) {
        currentSelectedFile = fileInput.files[0]; // Seçilen dosyayı sakla
        fileNameDisplay.textContent = currentSelectedFile.name;
    } else {
        currentSelectedFile = null;
        fileNameDisplay.textContent = "veya seçmek için tıklayın"; // Metni sıfırla
    }
});

// Drag-and-drop olayları
dropZone.addEventListener('dragover', (event) => {
    event.preventDefault(); // Varsayılan davranışı engelle (dosyanın tarayıcıda açılmasını)
    dropZone.classList.add('drag-over'); // Görsel geri bildirim için sınıf ekle
});

dropZone.addEventListener('dragleave', (event) => {
    event.preventDefault();
    dropZone.classList.remove('drag-over'); // Görsel geri bildirimi kaldır
});

dropZone.addEventListener('drop', (event) => {
    event.preventDefault(); // Varsayılan davranışı engelle
    dropZone.classList.remove('drag-over'); // Görsel geri bildirimi kaldır

    if (event.dataTransfer.files.length > 0) {
        currentSelectedFile = event.dataTransfer.files[0]; // Sürüklenen dosyayı al
        fileNameDisplay.textContent = currentSelectedFile.name; // Dosya adını göster
    } else {
        currentSelectedFile = null;
        fileNameDisplay.textContent = "veya seçmek için tıklayın"; // Metni sıfırla
    }
});

uploadForm.addEventListener('submit', function(event){
    event.preventDefault(); //sayfanın yenilemesini engeller
    
    //kullanıcı dosya secip secmediğini kontrol et
    if(!currentSelectedFile){ // currentSelectedFile değişkenini kontrol et
        resultArea.className = "alert-danger"; // CSS ile uyumlu hale getirildi
        resultArea.innerHTML = "Lütfen bir dosya seçiniz";
        return;
    }

    //dosyayı paketmele işlemi (FormData)
    //dosyayı pythonun anlayacagi şekikde paketleme yapıyoruz
    const formData = new FormData(); 
    formData.append("file", currentSelectedFile); // currentSelectedFile değişkenini kullan


    //arayüzü "yükleniyor" moduna almak için 
    //dosya yüklenirken kullanıcıya yükleme durumunu bildiriyoruz.

    resultArea.className = "alert-loading"; // CSS ile uyumlu hale getirildi
    resultArea.innerHTML = `<strong>${currentSelectedFile.name}</strong> yükleniyor...`; // Template literal için backtick kullanıldı

    //fetch yola cikiyor 
    //arka planda pythona /tarama rotasına gonderiliyor

    fetch('/scan', { // Flask tarafındaki rota '/scan' olarak düzeltildi
        method: 'POST',     //veri gonderecegimiz için POST metodu sectik
        body: formData      //paketlediğimiz dosyayı yola cıkardık
    })
    .then(response => response.json())    //pythondan gelen veriyi json formatına cevir
    .then(data => {
        
        //pythondan cevap gelmesi 
        // pythondan donen cevaba gore alttaki kutunun rengini ve yazısını anlık olarak değiştir

        // Flask'tan gelen 'status' ve 'message' anahtarları kullanıldı
        if (data.status === 'success'){
            resultArea.className = "alert-success"; // CSS ile uyumlu hale getirildi
            resultArea.innerHTML = `🛡️ <strong>${data.message}</strong>` // Template literal için backtick kullanıldı
        }
        else if (data.status === 'danger'){
            resultArea.className = "alert-danger"; // CSS ile uyumlu hale getirildi (warning -> danger)
            resultArea.innerHTML = `⚠️ <strong>${data.message}</strong>` // Template literal için backtick kullanıldı
        }
        else {
            resultArea.className = "alert-danger"; // CSS ile uyumlu hale getirildi
            // Flask'tan gelen 'error' anahtarını kontrol etmek daha doğru olabilir
            resultArea.innerHTML = `Anlaşılmayan bir hata oluştu: ${data.message || data.error || 'Bilinmeyen bir hata.'}` // Template literal için backtick kullanıldı
        }
    })
    .catch(error => {
        //eğer sunucu kapalıysa veya baglantı koptuysa burayı calistiracak

        console.error("Sunucuya bağlanırken hata oluştu:", error);
        resultArea.className = "alert-danger"; // CSS ile uyumlu hale getirildi
        resultArea.innerHTML = "Sunucu bağlantısı kurulamadı! Lütfen arka plan sunucusunun çalıştığından emin olun.";
     })
}); // Event listener'ın kapanış parantezi eklendi
