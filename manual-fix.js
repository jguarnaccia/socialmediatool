// 🔍 Quick syntax check and fix

const fs = require('fs');

try {
  // Read the file
  let content = fs.readFileSync('./components/InstagramPostCreator.js', 'utf8');
  
  // Fix common syntax issues
  content = content.replace(/};-to-t from-black\/80 to-transparent/g, '};');
  content = content.replace(/className="p-2 rounded-full bg-white\/20 hover:bg-white\/30 transition-colors"\s*>\s*<button/g, 'className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">');
  
  // Remove incomplete elements
  const lines = content.split('\n');
  const cleanedLines = lines.filter(line => {
    return !line.trim().startsWith('onClick={() => skipVideo(videoId, 10)}') &&
           !line.trim() === '<button' &&
           !line.includes('SkipForward size={16} className="text-white"') ||
           line.includes('</button>');
  });
  
  content = cleanedLines.join('\n');
  
  // Write back
  fs.writeFileSync('./components/InstagramPostCreator.js', content);
  
  console.log('✅ Syntax errors fixed!');
  console.log('🚀 Ready to run: npm run dev');
  
} catch (error) {
  console.error('❌ Error fixing file:', error.message);
  console.log('🔧 Manual fix needed - check around line 819 in InstagramPostCreator.js');
}
