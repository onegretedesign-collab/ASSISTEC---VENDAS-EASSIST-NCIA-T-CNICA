import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeResizedDimensions,
  isDataImageUrl,
  MAX_RAW_IMAGE_SIZE_BYTES,
  validateImageFileMeta,
} from './imageUpload';

test('validateImageFileMeta accepts valid image types and extensions', () => {
  assert.equal(
    validateImageFileMeta({ name: 'camera.jpg', type: 'image/jpeg', size: 250_000 }).valid,
    true
  );
  assert.equal(
    validateImageFileMeta({ name: 'foto-celular.webp', type: '', size: 120_000 }).valid,
    true
  );
});

test('validateImageFileMeta rejects non-images, empty files, and oversized files', () => {
  const nonImg = validateImageFileMeta({ name: 'doc.pdf', type: 'application/pdf', size: 50_000 });
  assert.equal(nonImg.valid, false);

  const empty = validateImageFileMeta({ name: 'vazio.png', type: 'image/png', size: 0 });
  assert.equal(empty.valid, false);

  const tooBig = validateImageFileMeta({
    name: 'enorme.jpg',
    type: 'image/jpeg',
    size: MAX_RAW_IMAGE_SIZE_BYTES + 1,
  });
  assert.equal(tooBig.valid, false);
});

test('computeResizedDimensions scales down proportionally and preserves smaller images', () => {
  assert.deepEqual(computeResizedDimensions(600, 400, 900), { width: 600, height: 400 });
  assert.deepEqual(computeResizedDimensions(1800, 900, 900), { width: 900, height: 450 });
  assert.deepEqual(computeResizedDimensions(1200, 2400, 900), { width: 450, height: 900 });
});

test('isDataImageUrl distinguishes uploaded data URLs from standard URLs', () => {
  assert.equal(isDataImageUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isDataImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isDataImageUrl('/src/assets/images/prod_camera_bullet.jpg'), false);
  assert.equal(isDataImageUrl('https://exemplo.com/camera.jpg'), false);
});
