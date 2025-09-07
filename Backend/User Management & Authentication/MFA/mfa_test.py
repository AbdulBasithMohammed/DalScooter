from mfa import decrypt_caeser # importing the decrypt_caeser function from the mfa.py file

# Test cases for decrypt_caeser
def test_decrypt_caeser():
    test_cases = [
        {"cipher_text": "hello", "shift": 3, "expected": "khoor", "description": "Lowercase, shift 3"},
        {"cipher_text": "HELLO", "shift": 3, "expected": "KHOOR", "description": "Uppercase, shift 3"},
        {"cipher_text": "abc-xyz-123", "shift": 3, "expected": "def-abc-123", "description": "Alphanumeric with hyphens, shift 3"},
        {"cipher_text": "ZEBRA", "shift": 1, "expected": "AFCSB", "description": "Uppercase, wrap around, shift 1"},
        {"cipher_text": "zebra", "shift": 1, "expected": "afcsb", "description": "Lowercase, wrap around, shift 1"},
        {"cipher_text": "A", "shift": 26, "expected": "A", "description": "Single letter, shift 26 (no change)"},
        {"cipher_text": "xyz", "shift": 3, "expected": "abc", "description": "Lowercase, wrap around, shift 3"},
    ]
    passed_tests = 0
    total_tests = len(test_cases)
    print("=== Caesar Cipher Test Cases ===\n")
    for i, case in enumerate(test_cases, 1):
        result = decrypt_caeser(case["cipher_text"], case["shift"])
        passed = result == case["expected"]
        print(f"Test {i}: {case['description']}")
        print(f"  Input:     '{case['cipher_text']}'")
        print(f"  Shift:     {case['shift']}")
        print(f"  Result:    '{result}'")
        print(f"  Expected:  '{case['expected']}'")
        print(f"  {'✅ PASSED' if passed else '❌ FAILED'}\n")
        if passed:
            passed_tests += 1
    print(f"=== Test Results ===")
    print(f"Passed: {passed_tests}/{total_tests}")
    print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
    if passed_tests == total_tests:
        print("🎉 All tests passed!")
    else:
        print("⚠️  Some tests failed. Check the logic.")

test_decrypt_caeser()