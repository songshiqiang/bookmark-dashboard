import { execSync } from 'child_process';
import { existsSync, rmSync } from 'fs';
import process from 'node:process';
import { resolve } from 'path';

/**
 * 将 dist 文件夹打包为 dist.zip
 * 该脚本使用 macOS 系统的 zip 命令以确保效率和递归处理。
 */
const __dirname = resolve();
const distDir = resolve(__dirname, 'dist');
const zipFile = resolve(__dirname, 'dist.zip');

console.log('🚀 开始打包 dist 文件夹...');

// 检查 dist 目录是否存在
if (!existsSync(distDir)) {
  console.error('❌ 错误: "dist" 目录不存在。请先运行 "npm run build"！');
  process.exit(1);
}

// 如果已存在 dist.zip，先删除
if (existsSync(zipFile)) {
  console.log('🧹 清理旧的 dist.zip...');
  rmSync(zipFile);
}

try {
  // 使用系统 zip 命令
  // -r: 递归压缩
  // -q: 安静模式
  console.log('📦 正在压缩...');
  execSync(`zip -r -q dist.zip dist`);
  
  console.log('✅ 打包成功! 生成文件: dist.zip');
} catch (error) {
  console.error('❌ 打包失败:', error.message);
  process.exit(1);
}
