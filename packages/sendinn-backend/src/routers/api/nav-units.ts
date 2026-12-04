import { Response } from 'express';
import { navUnitService } from '../../services';

const getNavUnits = async (_req: unknown, res: Response) => {
  res.json(await navUnitService.getSupportedNavUnits());
};

export { getNavUnits };
