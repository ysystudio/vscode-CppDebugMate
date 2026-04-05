import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { getRawImagePointerTypeInfo } from '../utils/opencv';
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

	test('rejects unsupported raw pointer element types', () => {
		const info = getRawImagePointerTypeInfo('bool *');
		assert.strictEqual(info.isSupported, false);
	});
});
