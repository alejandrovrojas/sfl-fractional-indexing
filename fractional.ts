// fractional-indexer
// 0.1.0
//
// https://observablehq.com/@dgreensp/implementing-fractional-indexing

const digits:       string = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const digit_first:  string = '0';
const digit_last:   string = 'z';
const int_zero:     string = 'a0';
const int_smallest: string = 'A' + '0'.repeat(get_int_length('A') - 1);

export function generate_key_between(a: string | null, b: string | null): string {
	if (a !== null) {
		validate_order_key(a);
	}

	if (b !== null) {
		validate_order_key(b);
	}

	if (a !== null && b !== null && a >= b) {
		throw new Error(a + ' >= ' + b);
	}

	if (a === null && b === null) {
		return int_zero;
	}

	if (a === null) {
		const int_b = get_int_part(b as string);
		const fraction_b = (b as string).slice(int_b.length);

		if (int_b === int_smallest) {
			return int_b + midpoint('', fraction_b);
		}

		const prev = decrement_int(int_b);

		if (prev !== null) {
			return prev;
		}

		if (int_b < (b as string)) {
			return int_b;
		}

		return int_b + midpoint('', fraction_b);
	}

	if (b === null) {
		const int_a = get_int_part(a);
		const fraction_a = a.slice(int_a.length);
		const next = increment_int(int_a);

		if (next === null) {
			return int_a + midpoint(fraction_a, null);
		}

		return next;
	}

	const int_a = get_int_part(a);
	const fraction_a = a.slice(int_a.length);
	const int_b = get_int_part(b);
	const fraction_b = b.slice(int_b.length);

	if (int_a === int_b) {
		return int_a + midpoint(fraction_a, fraction_b);
	}

	const next = increment_int(int_a);

	if (next !== null && next < b) {
		return next;
	}

	return int_a + midpoint(fraction_a, null);
}

export function generate_n_keys_between(a: string | null, b: string | null, n: number): string[] {
	if (!Number.isInteger(n) || n < 0) {
		throw new Error('n must be a non-negative integer');
	}

	if (n === 0) {
		return [];
	}

	if (n === 1) {
		return [generate_key_between(a, b)];
	}

	if (b === null) {
		let current = generate_key_between(a, b);
		const result = [current];

		for (let i = 0; i < n - 1; i++) {
			current = generate_key_between(current, b);
			result.push(current);
		}

		return result;
	}

	if (a === null) {
		let current = generate_key_between(a, b);
		const result = [current];

		for (let i = 0; i < n - 1; i++) {
			current = generate_key_between(a, current);
			result.push(current);
		}

		result.reverse();
		return result;
	}

	const left_count = Math.floor(n / 2);
	const pivot = generate_key_between(a, b);
	const left_side = generate_n_keys_between(a, pivot, left_count);
	const right_side = generate_n_keys_between(pivot, b, n - left_count - 1);

	return Array.prototype.concat(left_side, pivot, right_side);
}

function index_of_digit(ch: string): number {
	const index = digits.indexOf(ch);

	if (index === -1) {
		throw new Error('invalid digit: ' + ch);
	}

	return index;
}

function midpoint(a: string, b: string | null): string {
	if (b !== null && a >= b) {
		throw new Error(a + ' >= ' + b);
	}

	if (a.endsWith(digit_first) || (b !== null && b.endsWith(digit_first))) {
		throw new Error('trailing zero');
	}

	if (b !== null) {
		let n = 0;

		while ((a.charAt(n) || digit_first) === b.charAt(n)) {
			n++;
		}

		if (n > 0) {
			const prefix = b.slice(0, n);
			return prefix + midpoint(a.slice(n), b.slice(n));
		}
	}

	const digit_a = a ? index_of_digit(a.charAt(0)) : 0;
	const digit_b = b !== null ? index_of_digit(b.charAt(0)) : digits.length;

	if (digit_b - digit_a > 1) {
		const mid_digit = Math.round(0.5 * (digit_a + digit_b));
		return digits.charAt(mid_digit);
	}

	if (b !== null && b.length > 1) {
		return b.slice(0, 1);
	}

	const lead = digits.charAt(digit_a);
	return lead + midpoint(a.slice(1), null);
}

function get_int_length(head: string): number {
	if (head >= 'a' && head <= 'z') {
		return head.charCodeAt(0) - 'a'.charCodeAt(0) + 2;
	}

	if (head >= 'A' && head <= 'Z') {
		return 'Z'.charCodeAt(0) - head.charCodeAt(0) + 2;
	}

	throw new Error('invalid integer head: ' + head);
}

function get_int_part(key: string): string {
	if (key.length === 0) {
		throw new Error('invalid order key: ' + key);
	}

	const length = get_int_length(key.charAt(0));

	if (key.length < length) {
		throw new Error('invalid order key: ' + key);
	}

	const integer = key.slice(0, length);
	validate_int(integer);

	return integer;
}

function increment_int(x: string): string | null {
	validate_int(x);

	const chars = x.split('');
	const head = chars.shift() as string;

	let carry = true;

	for (let i = chars.length - 1; carry && i >= 0; i--) {
		const next = index_of_digit(chars[i]) + 1;

		if (next === digits.length) {
			chars[i] = digit_first;
		} else {
			chars[i] = digits.charAt(next);
			carry = false;
		}
	}

	if (!carry) {
		return head + chars.join('');
	}

	if (head === 'Z') {
		return 'a' + digit_first.repeat(chars.length);
	}

	if (head === 'z') {
		return null;
	}

	const next_head = String.fromCharCode(head.charCodeAt(0) + 1);

	if (next_head > 'a') {
		chars.push(digit_first);
	} else {
		chars.pop();
	}

	return next_head + chars.join('');
}

function decrement_int(x: string): string | null {
	validate_int(x);

	const chars = x.split('');
	const head = chars.shift() as string;

	let borrow = true;

	for (let i = chars.length - 1; borrow && i >= 0; i--) {
		const next = index_of_digit(chars[i]) - 1;

		if (next === -1) {
			chars[i] = digit_last;
		} else {
			chars[i] = digits.charAt(next);
			borrow = false;
		}
	}

	if (!borrow) {
		return head + chars.join('');
	}

	if (head === 'a') {
		return 'Z' + digit_last.repeat(chars.length);
	}

	if (head === 'A') {
		return null;
	}

	const next_head = String.fromCharCode(head.charCodeAt(0) - 1);

	if (next_head < 'Z') {
		chars.push(digit_last);
	} else {
		chars.pop();
	}

	return next_head + chars.join('');
}

function validate_int(int: string): void {
	if (!int) {
		throw new Error('integer part missing');
	}

	const expected = get_int_length(int.charAt(0));

	if (int.length !== expected) {
		throw new Error('invalid integer length: ' + int);
	}

	for (let i = 1; i < int.length; i++) {
		index_of_digit(int.charAt(i));
	}
}

function validate_order_key(key: string): void {
	if (key === int_smallest) {
		throw new Error('invalid order key: ' + key);
	}

	const integer = get_int_part(key);
	const fraction = key.slice(integer.length);

	if (fraction.endsWith(digit_first)) {
		throw new Error('invalid order key: ' + key);
	}

	for (let i = 0; i < fraction.length; i++) {
		index_of_digit(fraction.charAt(i));
	}
}
