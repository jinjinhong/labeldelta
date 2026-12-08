/* Generated, synthetic demo. No customer images. */
window.LabelDeltaDemo = async function () {
  function scene(index) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360;
    const x = c.getContext('2d');
    const grad = x.createLinearGradient(0, 0, 0, 360); grad.addColorStop(0, '#a7c4da'); grad.addColorStop(.53, '#e2ebf2'); grad.addColorStop(.54, '#46596c'); grad.addColorStop(1, '#21384c');
    x.fillStyle = grad; x.fillRect(0, 0, 640, 360);
    x.fillStyle = '#849cb0'; for (let i = 0; i < 8; i++) x.fillRect(i * 90, 85 + i % 3 * 16, 65, 110);
    x.fillStyle = '#dde4e4'; x.beginPath(); x.moveTo(280, 360); x.lineTo(315, 200); x.lineTo(319, 200); x.lineTo(300, 360); x.fill();
    x.fillStyle = index % 2 ? '#dbab6e' : '#55a5b7'; x.fillRect(110, 190, 140, 70); x.fillStyle = '#243d51'; x.fillRect(132, 199, 80, 23); x.fillRect(123, 252, 23, 17); x.fillRect(216, 252, 23, 17);
    x.fillStyle = '#e1c1a8'; x.beginPath(); x.arc(427, 166, 11, 0, Math.PI * 2); x.fill(); x.fillStyle = '#e18176'; x.fillRect(413, 178, 28, 58); x.fillStyle = '#243d51'; x.fillRect(415, 231, 9, 38); x.fillRect(432, 231, 9, 38);
    x.fillStyle = '#ffffffb8'; x.font = '13px sans-serif'; x.fillText('SYNTHETIC SAMPLE / ' + String(index).padStart(3, '0'), 20, 26);
    return new Promise(resolve => c.toBlob(resolve, 'image/png'));
  }
  const blobs = await Promise.all([scene(1), scene(2), scene(3)]);
  function files(which) {
    const images = [{ id: 1, file_name: 'scene_001.png', width: 640, height: 360 }, { id: 2, file_name: 'scene_002.png', width: 640, height: 360 }];
    if (which === 'B') images.push({ id: 3, file_name: 'scene_003.png', width: 640, height: 360 });
    const annotations = [{ id: 1, image_id: 1, category_id: 1, bbox: [110, 190, 140, 80] }, { id: 2, image_id: 1, category_id: 2, bbox: [411, 153, 35, 120] }, { id: 3, image_id: 2, category_id: 1, bbox: [110, 190, 140, 80] }];
    if (which === 'B') {
      annotations[0].id = 101; annotations[0].bbox = [120, 190, 140, 80];
      annotations[1].category_id = 3;
      annotations.push({ id: 4, image_id: 2, category_id: 1, bbox: [610, 190, 60, 70] }, { id: 5, image_id: 3, category_id: 2, bbox: [411, 153, 35, 120] });
    }
    const doc = { images, annotations, categories: [{ id: 1, name: 'car' }, { id: 2, name: 'person' }, { id: 3, name: 'cyclist' }] };
    return [new File([JSON.stringify(doc)], 'annotations.json', { type: 'application/json' }), ...images.map((im, i) => new File([blobs[i]], im.file_name, { type: 'image/png' }))];
  }
  return { A: files('A'), B: files('B') };
};
