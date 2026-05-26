### Escape Sequences

The escape character ` (back-tick or grave accent) is used to indicate that the
character immediately following it should be interpreted differently than it
normally would. This character is at the upper left corner of most English
keyboards.

In AutoHotkey the following escape sequences can be used:

Sequence Result ``	` (literal accent; i.e. two consecutive escape characters
result in a single literal character) `; ; (literal semicolon)

Note: It is not necessary to escape a semicolon which has any character other
than space or tab to its immediate left, since it would not be interpreted as a
comment anyway.

`:	: (literal colon). This is necessary only in a hotstring's triggering abbreviation. `{
{ (keyboard key). This is only valid, and is required, when remapping a key to
{. `n	newline (linefeed/LF) `r carriage return (CR) `b	backspace `t tab (the more
typical horizontal variety) `s	space `v vertical tab -- corresponds to Ascii
value 11. It can also be manifest in some applications by typing Ctrl+K.
`a	alert (bell) -- corresponds to Ascii value 7. It can also be manifest in some applications by typing Ctrl+G. `f
formfeed -- corresponds to Ascii value 12. It can also be manifest in some
applications by typing Ctrl+L. `" or `' Single-quote marks (') and double-quote
marks (") function identically, except that a string enclosed in single-quote
marks can contain literal double-quote marks and vice versa. Therefore, to
include an actual quote mark inside a literal string, escape the quote mark or
enclose the string in the opposite type of quote mark. For example: Var := "The
color `"red`" was found." or Var := 'The color "red" was found.'.

## String and RegEx Escaping Guidelines

### Escape Character

- In AutoHotkey v2, the backtick (`) is the escape character, NOT backslash (\)
- Backtick is located at the upper left corner of most English keyboards

### Key Escape Sequences

| Sequence | Result                         |
| -------- | ------------------------------ |
| ` `` `   | Literal backtick (`)           |
| `` `" `` | Literal double quote (")       |
| `` `' `` | Literal single quote (')       |
| `` `n `` | Newline                        |
| `` `t `` | Tab                            |
| `` `r `` | Carriage return                |
| `` `s `` | Space                          |
| `` `b `` | Backspace                      |
| `` `: `` | Literal colon (for hotstrings) |
| `` `; `` | Literal semicolon              |
| `` `a `` | Alert/bell (ASCII 7)           |
| `` `v `` | Vertical tab (ASCII 11)        |
| `` `f `` | Form feed (ASCII 12)           |

### Regex Pattern Escaping Rules

1. Double quotes in regex patterns MUST be escaped with backtick:

   ```cpp
   pattern := "`"([^`"]*)`""  ; Matches text in double quotes
   ```

2. Literal backslashes in file paths need double escaping:

   ```cpp
   filePath := "C:\\Folder\\File.txt"  ; Using double backslash
   regexPath := "C:\\\\Folder\\\\File\\.txt"  ; In regex (4 backslashes per literal backslash)
   ```

3. Special regex characters need escaping with backslash:
   ```cpp
   pattern := "\d+\.\d+"  ; Matches numbers with decimal point
   ```

### Alternative String Techniques

1. Use single quotes to contain double quotes:

   ```cpp
   str := 'He said "Hello" to me'  ; No escaping needed
   ```

2. Use doubled quotes to escape quotes:
   ```cpp
   str := "He said ""Hello"" to me"  ; Double quotes become literal
   ```

### Common Regex Patterns (Properly Escaped)

| Purpose             | Pattern                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| Extract quoted text | `` `"([^`"]*)`" ``                                                       |
| Match file path     | `^(?:[a-zA-Z]:\\\|\\\\)(?:[^\\/:*?`"<>\|\r\n]+\\)_[^\\/:_?`"<>\|\r\n]*$` |
| Match with quotes   | `^`".\*`"$`                                                              |

### Code Validation Checks

- Always verify backticks (`) are used to escape quotes, not backslashes (\)
- Match opening/closing quotes in pairs
- Test patterns with RegExMatch() before implementing
