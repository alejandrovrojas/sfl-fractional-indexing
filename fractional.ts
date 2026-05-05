// fractional-indexer
// 0.1.0
//
// https://observablehq.com/@dgreensp/implementing-fractional-indexing

export class FractionalIndexer {
	private readonly digits:       string = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
	private readonly digit_first:  string = '0';
	private readonly digit_last:   string = 'z';
	private readonly int_zero:     string = 'a0';
	private readonly int_smallest: string = 'A' + '0'.repeat(this.get_int_length('A') - 1);

	public generate_key_between(a: string | null, b: string | null): string {
		if (a !== null) {
			this.validate_order_key(a);
		}

		if (b !== null) {
			this.validate_order_key(b);
		}

		if (a !== null && b !== null && a >= b) {
			throw new Error(a + ' >= ' + b);
		}

		if (a === null && b === null) {
			return this.int_zero;
		}

		if (a === null) {
			const int_b = this.get_int_part(b as string);
			const fraction_b = (b as string).slice(int_b.length);

			if (int_b === this.int_smallest) {
				return int_b + this.midpoint('', fraction_b);
			}

			const prev = this.decrement_int(int_b);

			if (prev !== null) {
				return prev;
			}

			if (int_b < (b as string)) {
				return int_b;
			}

			return int_b + this.midpoint('', fraction_b);
		}

		if (b === null) {
			const int_a = this.get_int_part(a);
			const fraction_a = a.slice(int_a.length);
			const next = this.increment_int(int_a);

			if (next === null) {
				return int_a + this.midpoint(fraction_a, null);
			}

			return next;
		}

		const int_a = this.get_int_part(a);
		const fraction_a = a.slice(int_a.length);
		const int_b = this.get_int_part(b);
		const fraction_b = b.slice(int_b.length);

		if (int_a === int_b) {
			return int_a + this.midpoint(fraction_a, fraction_b);
		}

		const next = this.increment_int(int_a);

		if (next !== null && next < b) {
			return next;
		}

		return int_a + this.midpoint(fraction_a, null);
	}

	public generate_n_keys_between(a: string | null, b: string | null, n: number): string[] {
		if (!Number.isInteger(n) || n < 0) {
			throw new Error('n must be a non-negative integer');
		}

		if (n === 0) {
			return [];
		}

		if (n === 1) {
			return [this.generate_key_between(a, b)];
		}

		if (b === null) {
			let current = this.generate_key_between(a, b);
			const result = [current];

			for (let i = 0; i < n - 1; i++) {
				current = this.generate_key_between(current, b);
				result.push(current);
			}

			return result;
		}

		if (a === null) {
			let current = this.generate_key_between(a, b);
			const result = [current];

			for (let i = 0; i < n - 1; i++) {
				current = this.generate_key_between(a, current);
				result.push(current);
			}

			result.reverse();
			return result;
		}

		const left_count = Math.floor(n / 2);
		const pivot = this.generate_key_between(a, b);
		const left_side = this.generate_n_keys_between(a, pivot, left_count);
		const right_side = this.generate_n_keys_between(pivot, b, n - left_count - 1);

		return Array.prototype.concat(left_side, pivot, right_side);
	}

	private index_of_digit(ch: string): number {
		const index = this.digits.indexOf(ch);

		if (index === -1) {
			throw new Error('invalid digit: ' + ch);
		}

		return index;
	}

	private midpoint(a: string, b: string | null): string {
		if (b !== null && a >= b) {
			throw new Error(a + ' >= ' + b);
		}

		if (a.endsWith(this.digit_first) || (b !== null && b.endsWith(this.digit_first))) {
			throw new Error('trailing zero');
		}

		if (b !== null) {
			let n = 0;

			while ((a.charAt(n) || this.digit_first) === b.charAt(n)) {
				n++;
			}

			if (n > 0) {
				const prefix = b.slice(0, n);
				return prefix + this.midpoint(a.slice(n), b.slice(n));
			}
		}

		const digit_a = a ? this.index_of_digit(a.charAt(0)) : 0;
		const digit_b = b !== null ? this.index_of_digit(b.charAt(0)) : this.digits.length;

		if (digit_b - digit_a > 1) {
			const mid_digit = Math.round(0.5 * (digit_a + digit_b));
			return this.digits.charAt(mid_digit);
		}

		if (b !== null && b.length > 1) {
			return b.slice(0, 1);
		}

		const lead = this.digits.charAt(digit_a);
		return lead + this.midpoint(a.slice(1), null);
	}

	private get_int_length(head: string): number {
		if (head >= 'a' && head <= 'z') {
			return head.charCodeAt(0) - 'a'.charCodeAt(0) + 2;
		}

		if (head >= 'A' && head <= 'Z') {
			return 'Z'.charCodeAt(0) - head.charCodeAt(0) + 2;
		}

		throw new Error('invalid integer head: ' + head);
	}

	private get_int_part(key: string): string {
		if (key.length === 0) {
			throw new Error('invalid order key: ' + key);
		}

		const length = this.get_int_length(key.charAt(0));

		if (key.length < length) {
			throw new Error('invalid order key: ' + key);
		}

		const integer = key.slice(0, length);
		this.validate_int(integer);

		return integer;
	}

	private increment_int(x: string): string | null {
		this.validate_int(x);

		const chars = x.split('');
		const head = chars.shift() as string;

		let carry = true;

		for (let i = chars.length - 1; carry && i >= 0; i--) {
			const next = this.index_of_digit(chars[i]) + 1;

			if (next === this.digits.length) {
				chars[i] = this.digit_first;
			} else {
				chars[i] = this.digits.charAt(next);
				carry = false;
			}
		}

		if (!carry) {
			return head + chars.join('');
		}

		if (head === 'Z') {
			return 'a' + this.digit_first.repeat(chars.length);
		}

		if (head === 'z') {
			return null;
		}

		const next_head = String.fromCharCode(head.charCodeAt(0) + 1);

		if (next_head > 'a') {
			chars.push(this.digit_first);
		} else {
			chars.pop();
		}

		return next_head + chars.join('');
	}

	private decrement_int(x: string): string | null {
		this.validate_int(x);

		const chars = x.split('');
		const head = chars.shift() as string;

		let borrow = true;

		for (let i = chars.length - 1; borrow && i >= 0; i--) {
			const next = this.index_of_digit(chars[i]) - 1;

			if (next === -1) {
				chars[i] = this.digit_last;
			} else {
				chars[i] = this.digits.charAt(next);
				borrow = false;
			}
		}

		if (!borrow) {
			return head + chars.join('');
		}

		if (head === 'a') {
			return 'Z' + this.digit_last.repeat(chars.length);
		}

		if (head === 'A') {
			return null;
		}

		const next_head = String.fromCharCode(head.charCodeAt(0) - 1);

		if (next_head < 'Z') {
			chars.push(this.digit_last);
		} else {
			chars.pop();
		}

		return next_head + chars.join('');
	}

	private validate_int(int: string): void {
		if (!int) {
			throw new Error('integer part missing');
		}

		const expected = this.get_int_length(int.charAt(0));

		if (int.length !== expected) {
			throw new Error('invalid integer length: ' + int);
		}

		for (let i = 1; i < int.length; i++) {
			this.index_of_digit(int.charAt(i));
		}
	}

	private validate_order_key(key: string): void {
		if (key === this.int_smallest) {
			throw new Error('invalid order key: ' + key);
		}

		const integer = this.get_int_part(key);
		const fraction = key.slice(integer.length);

		if (fraction.endsWith(this.digit_first)) {
			throw new Error('invalid order key: ' + key);
		}

		for (let i = 0; i < fraction.length; i++) {
			this.index_of_digit(fraction.charAt(i));
		}
	}
}
