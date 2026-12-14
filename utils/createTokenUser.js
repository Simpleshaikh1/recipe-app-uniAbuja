const createTokenUser = (user) => {
    return {name: user.email, userId: user._id, role: user.role, sessionVersion: user.sessionVersion || 0}
}

module.exports = createTokenUser;