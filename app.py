from flask import Flask, render_template, request, jsonify
import clamd
import os

app = Flask(__name__)

#geçici klasor adi gerekli
#dosyaların taranabilmesi için diske kaydetmemiz lazım
UPLOAD_FOLDER = 'gecici_klasor'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/scan', methods=['POST'])
def dosya_tara():
    # JS'den gelen 'file' anahtarını kontrol et
    if 'file' not in request.files:
        return jsonify({'status': 'danger', 'message': 'Paketten dosya çıkmadı!'})
    
    file = request.files['file']

    #kullanıcı dosya secmeden gonderdiyse
    if file.filename == '':
        return jsonify ({'status': 'danger', 'message': 'Dosya adı boş!'})
    
    #DOSYAYI GECİCİ OLARAK DİSKE KAYDETME
    # dosya_yolu = os.path.join(UPLOAD_FOLDER, file.filename) # Artık dosyayı diske kaydetmeyeceğimiz için bu satıra gerek yok.

    try:
        # Dosyayı diske kaydetmek yerine, stream'ini (veri akışını) doğrudan ClamAV'e gönderiyoruz.
        # Bu, disk I/O'sunu ortadan kaldırdığı için daha verimli bir yöntemdir.
        cd = clamd.ClamdNetworkSocket(host='127.0.0.1', port=3310)
        tarama_sonucu = cd.instream(file.stream)

        if tarama_sonucu and 'stream' in tarama_sonucu and tarama_sonucu['stream'][0] == 'FOUND':
            virus_adi = tarama_sonucu['stream'][1]
            return jsonify({
                'status': 'danger',
                'message': f" Zararlı Yazılım Tespit Edildi! Tür: {virus_adi}"
            })
        else:
            return jsonify({
                'status': 'success',
                'message': f" '{file.filename}' başarıyla tarandı. ClamAV: Tehlike bulunmadı!"
            })
    except clamd.ClamdError as e:
        # ClamAV ile ilgili özel hataları yakala (örn: ClamAV sunucusu çalışmıyor)
        return jsonify({
            'status': 'danger',
            'message': f"ClamAV tarama hatası: {str(e)}. Lütfen ClamAV sunucusunun çalıştığından emin olun."
        })
    except Exception as e:
        # Diğer tüm beklenmeyen hataları yakala
        return jsonify({
            'status': 'danger',
            'message': f"Dosya taranırken beklenmeyen bir hata oluştu: {str(e)}"
        })
    finally:
        # Dosyayı diske kaydetmediğimiz için 'finally' bloğunda silme işlemine gerek kalmadı.
        pass

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)