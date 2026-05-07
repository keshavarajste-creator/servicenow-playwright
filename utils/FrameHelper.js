class FrameHelper {

    static main(page) {
        return page.frameLocator('#gsft_main');
    }
}

module.exports = { FrameHelper };