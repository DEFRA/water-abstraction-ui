const { expect } = require('@hapi/code')
const { afterEach, beforeEach, experiment, test } = exports.lab = require('@hapi/lab').script()
const sinon = require('sinon')
const sandbox = sinon.createSandbox()

const testHelpers = require('../../test-helpers')
const config = require('external/config')
const controller = require('external/modules/registration/controller')

experiment('getRegisterSuccess', () => {
  let viewContext

  beforeEach(async () => {
    const request = testHelpers.getMinimalRequest()
    request.query = {
      email: 'test@example.com'
    }

    const h = {
      view: sinon.spy()
    }

    controller.getRegisterSuccess(request, h)

    viewContext = h.view.args[0][1]
  })

  test('adds email from request to view context', async () => {
    expect(viewContext.email).to.equal('test@example.com')
  })
})

experiment('getUrlWithEmailParam', () => {
  test('omits the email query param when includeEmail is false', async () => {
    const options = {
      redirect: '/url',
      includeEmail: false
    }
    const result = controller.getUrlWithEmailParam('email-param', options)
    expect(result).to.equal('/url')
  })

  test('adds the email query param when includeEmail is true', async () => {
    const options = {
      redirect: '/url',
      includeEmail: true
    }
    const result = controller.getUrlWithEmailParam('email-param', options)
    expect(result).to.equal('/url?email=email-param')
  })

  test('encodes the email address part', async () => {
    const options = {
      redirect: '/url',
      includeEmail: true
    }
    const result = controller.getUrlWithEmailParam('test@example.com', options)
    expect(result).to.equal('/url?email=test%40example.com')
  })
})

experiment('getRegisterStart', () => {
  let h

  beforeEach(() => {
    h = { redirect: sandbox.spy(), view: sandbox.spy() }
  })

  afterEach(() => {
    sandbox.restore()
  })

  experiment('when the external user register feature is enabled', () => {
    beforeEach(() => {
      sandbox.stub(config, 'featureToggles').value({ enableExternalUserRegister: true })
    })

    test('redirects to the external app register page', async () => {
      controller.getRegisterStart(testHelpers.getMinimalRequest(), h)

      expect(h.redirect.calledWith('/ext/users/register')).to.be.true()
      expect(h.view.called).to.be.false()
    })
  })

  experiment('when the external user register feature is disabled', () => {
    beforeEach(() => {
      sandbox.stub(config, 'featureToggles').value({ enableExternalUserRegister: false })
    })

    test('renders the legacy start page', async () => {
      controller.getRegisterStart(testHelpers.getMinimalRequest(), h)

      expect(h.view.lastCall.args[0]).to.equal('nunjucks/registration/start')
      expect(h.redirect.called).to.be.false()
    })
  })
})

experiment('getEmailAddress', () => {
  let h

  beforeEach(() => {
    h = { redirect: sandbox.spy(), view: sandbox.spy() }
  })

  afterEach(() => {
    sandbox.restore()
  })

  experiment('when the external user register feature is enabled', () => {
    beforeEach(() => {
      sandbox.stub(config, 'featureToggles').value({ enableExternalUserRegister: true })
    })

    test('redirects to the external app register email page', async () => {
      controller.getEmailAddress(testHelpers.getMinimalRequest(), h)

      expect(h.redirect.calledWith('/ext/users/register/email')).to.be.true()
      expect(h.view.called).to.be.false()
    })
  })

  experiment('when the external user register feature is disabled', () => {
    beforeEach(() => {
      sandbox.stub(config, 'featureToggles').value({ enableExternalUserRegister: false })
    })

    test('renders the legacy enter email page', async () => {
      controller.getEmailAddress(testHelpers.getMinimalRequest(), h)

      expect(h.view.lastCall.args[0]).to.equal('nunjucks/registration/enter-email')
      expect(h.redirect.called).to.be.false()
    })
  })
})
