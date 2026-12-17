import { RequestHandler } from 'express';
import { nologinCaptchaService } from '../../../services';

const getChallenge: RequestHandler = async (_req, res, next) => {
  try {
    res.json(nologinCaptchaService.createChallenge());
  } catch (err) {
    next(err);
  }
};

const post: RequestHandler = async (req, res, next) => {
  try {
    const token = nologinCaptchaService.createToken(req.body);
    res.json({ success: true, access_token: token });
  } catch (err) {
    next(err);
  }
};

export default {
  getChallenge,
  post,
};
