import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { getRawPointerImageSizeInfo, parseRawPointerDimensions } from '../cvVariablesProvider';
import { getRawImagePointerTypeInfo } from '../utils/opencv';
import { SyncManager } from '../utils/syncManager';
// import * as myExtension from '../../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('detects raw double pointer image support', () => {
		const info = getRawImagePointerTypeInfo('double *');
		assert.strictEqual(info.isSupported, true);
		assert.strictEqual(info.baseType, 'double');
		assert.strictEqual(info.depth, 6);
		assert.strictEqual(info.pointerDepth, 1);
	});

	test('detects raw double row-pointer image support', () => {
		const info = getRawImagePointerTypeInfo('double **');
		assert.strictEqual(info.isSupported, true);
		assert.strictEqual(info.baseType, 'double');
		assert.strictEqual(info.depth, 6);
		assert.strictEqual(info.pointerDepth, 2);
	});

	test('detects raw uint32_t pointer image support', () => {
		const info = getRawImagePointerTypeInfo('uint32_t *');
		assert.strictEqual(info.isSupported, true);
		assert.strictEqual(info.baseType, 'uint32_t');
		assert.strictEqual(info.depth, 4);
		assert.strictEqual(info.pointerDepth, 1);
	});

	test('detects raw unsigned int pointer with debugger qualifiers', () => {
		const info = getRawImagePointerTypeInfo('unsigned int * __ptr64');
		assert.strictEqual(info.isSupported, true);
		assert.strictEqual(info.baseType, 'unsigned int');
		assert.strictEqual(info.depth, 4);
		assert.strictEqual(info.pointerDepth, 1);
	});

	test('detects raw const unsigned int pointer', () => {
		const info = getRawImagePointerTypeInfo('const unsigned int * const');
		assert.strictEqual(info.isSupported, true);
		assert.strictEqual(info.baseType, 'unsigned int');
		assert.strictEqual(info.depth, 4);
		assert.strictEqual(info.pointerDepth, 1);
	});

	test('rejects unsupported raw pointer element types', () => {
		const info = getRawImagePointerTypeInfo('bool *');
		assert.strictEqual(info.isSupported, false);
	});

	test('raw pointer label falls back to dimension prompt when size is unknown', () => {
		const label = getRawPointerImageSizeInfo('unsigned char', 'raw_buffer_unknown');
		assert.strictEqual(label, 'raw unsigned char image (enter WxH)');
	});

	test('raw pointer label shows remembered dimensions when size is known', () => {
		SyncManager.setRawPointerDimensions('raw_buffer_known', 100, 80);

		const label = getRawPointerImageSizeInfo('unsigned char', 'raw_buffer_known');

		assert.strictEqual(label, 'raw unsigned char image (100x80)');
	});

	test('parses stored raw pointer dimensions', () => {
		assert.deepStrictEqual(parseRawPointerDimensions('640x480'), { width: 640, height: 480 });
		assert.deepStrictEqual(parseRawPointerDimensions(' 100 X 80 '), { width: 100, height: 80 });
	});

	test('rejects invalid stored raw pointer dimensions', () => {
		assert.strictEqual(parseRawPointerDimensions(undefined), undefined);
		assert.strictEqual(parseRawPointerDimensions(''), undefined);
		assert.strictEqual(parseRawPointerDimensions('100'), undefined);
		assert.strictEqual(parseRawPointerDimensions('0x80'), undefined);
		assert.strictEqual(parseRawPointerDimensions('100x0'), undefined);
	});
});
