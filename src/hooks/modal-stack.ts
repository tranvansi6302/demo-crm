class ModalStack {
    private stack: string[] = []

    push(id: string) {
        // Lọc bỏ id cũ (nếu có) trước khi push để đảm bảo id này luôn nhảy lên đỉnh (top)
        this.stack = [...this.stack.filter((x) => x !== id), id];
        console.log('ModalStack Push:', this.stack);
    }

    pop(id: string) {
        this.stack = this.stack.filter((x) => x !== id);
        console.log('ModalStack Pop:', this.stack);
    }

    peek() {
        return this.stack[this.stack.length - 1];
    }

    // Thêm hàm này để debug nếu cần
    getStack() {
        return this.stack;
    }
}

export const modalStack = new ModalStack();