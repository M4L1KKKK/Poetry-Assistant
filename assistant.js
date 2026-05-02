const fs = require('fs');

class PoetryAssistant {
    constructor(words) {
        if (!words) words = [];
        this.words = words;
        this.rhymeTrie = new Trie();
        this.indexWords();
    }

    indexWords() {
        const processedWords = new Map();
        
        for (let i = 0; i < this.words.length; i++) {
            const word = this.words[i];
            const wordLower = this.toLowerCase(word);
            if (processedWords.has(wordLower)) {
                continue;
            }
            const ending = this.getPhoneticEnding(word);
            this.rhymeTrie.insert(ending, word);
            processedWords.set(wordLower, true);
        }
    }

    toLowerCase(word) {
        let result = '';
        for (let i = 0; i < word.length; i++) {
            const code = word.charCodeAt(i);
            if (code >= 65 && code <= 90) {
                result += String.fromCharCode(code + 32);
            } else {
                result += word[i];
            }
        }
        return result;
    }

    getPhoneticEnding(word) {
        if (!word) return '';

        let lowerWord = this.toLowerCase(word);
        let cleanWord = '';

        for (let i = 0; i < lowerWord.length; i++) {
            const ch = lowerWord[i];
            if (ch >= 'a' && ch <= 'z') {
                cleanWord += ch;
            }
        }

        const vowels = ['a', 'e', 'i', 'o', 'u'];
        let vowelPositions = [];

        for (let i = 0; i < cleanWord.length; i++) {
            if (vowels.indexOf(cleanWord[i]) !== -1) {
                vowelPositions.push(i);
            }
        }

        if (vowelPositions.length === 0) return cleanWord;

        let startFrom = 0;
        if (vowelPositions.length > 2) {
            startFrom = vowelPositions[vowelPositions.length - 3];
        }

        return cleanWord.slice(startFrom);
    }

    getRhymes(inputWord, limit) {
        if (limit === undefined) limit = 10;
        const ending = this.getPhoneticEnding(inputWord);
        const rhymed = this.rhymeTrie.find(ending);
        const result = [];
        const inputLower = this.toLowerCase(inputWord);

        for (let i = 0; i < rhymed.length && result.length < limit; i++) {
            const wordLower = this.toLowerCase(rhymed[i]);
            if (wordLower !== inputLower) {
                result.push(rhymed[i]);
            }
        }

        return result;
    }

    getAlliterations(inputWord, limit) {
        if (!inputWord) return [];
        if (limit === undefined) limit = 10;

        const firstLetter = this.toLowerCase(inputWord[0]);
        const inputLower = this.toLowerCase(inputWord);
        const result = [];

        for (let i = 0; i < this.words.length && result.length < limit; i++) {
            const word = this.words[i];
            if (word.length === 0) continue;
            if (this.toLowerCase(word[0]) === firstLetter && this.toLowerCase(word) !== inputLower) {
                result.push(word);
            }
        }

        return result;
    }
}

class Trie {
    constructor() {
        this.root = {};
    }

    insert(key, word) {
        let node = this.root;
        const reversedKey = this.reverseString(key);

        for (let i = 0; i < reversedKey.length; i++) {
            const char = reversedKey[i];
            if (!node[char]) {
                node[char] = {};
            }
            node = node[char];
        }

        if (!node.words) {
            node.words = [];
        }
        node.words.push(word);
    }

    find(key) {
        let node = this.root;
        const reversedKey = this.reverseString(key);
        const results = [];

        for (let i = 0; i < reversedKey.length; i++) {
            const char = reversedKey[i];
            if (!node[char]) {
                return results;
            }
            node = node[char];
        }

        this.collectWords(node, results);
        return results;
    }

    reverseString(str) {
        let reversed = '';
        for (let i = str.length - 1; i >= 0; i--) {
            reversed += str[i];
        }
        return reversed;
    }

    collectWords(node, results) {
        if (node.words) {
            for (let i = 0; i < node.words.length; i++) {
                results.push(node.words[i]);
            }
        }

        for (const char in node) {
            if (char !== 'words') {
                this.collectWords(node[char], results);
            }
        }
    }
}

function main() {
    if (process.argv.length < 4) {
        console.log('Usage: node poetryAssistant.js <command> <word> [wordfile]');
        console.log('Commands: rhyme, alliterate');
        process.exit(1);
    }

    const command = process.argv[2];
    const word = process.argv[3];
    const wordFile = process.argv[4] || 'words.txt';

    try {
        const fileContent = fs.readFileSync(wordFile, 'utf-8');
        const lines = fileContent.split('\n');
        const words = [];
        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            if (trimmed.length > 0) {
                words.push(trimmed);
            }
        }

        const assistant = new PoetryAssistant(words);

        switch (command.toLowerCase()) {
            case 'rhyme':
                const rhymes = assistant.getRhymes(word);
                console.log('Rhymes for ' + word + ':', rhymes);
                break;
            case 'alliterate':
                const alliterations = assistant.getAlliterations(word);
                console.log('Alliterations for ' + word + ':', alliterations);
                break;
            default:
                console.log('Unknown command. Use "rhyme" or "alliterate"');
        }
    } catch (err) {
        console.error('Error: ' + err.message);
        process.exit(1);
    }
}

main();
